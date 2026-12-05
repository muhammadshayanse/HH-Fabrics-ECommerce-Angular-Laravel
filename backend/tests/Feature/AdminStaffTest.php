<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Laravel\Sanctum\Sanctum;
use Tests\DatabaseTestCase;

class AdminStaffTest extends DatabaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    private function person(string $role, ?string $email = null): User
    {
        $u = User::create(['name' => ucfirst($role), 'email' => $email ?? "$role@t.test", 'password' => 'Secret123']);
        $u->forceFill(['is_active' => true])->save();
        $u->assignRole($role);
        return $u;
    }

    private function as(User $u): static
    {
        Sanctum::actingAs($u, ['admin']);
        return $this;
    }

    public function test_me_returns_roles_and_permissions(): void
    {
        $this->as($this->person('manager'))->getJson('/api/v1/admin/me')
            ->assertOk()->assertJsonPath('roles.0', 'manager')
            ->assertJsonFragment(['orders.manage']);
    }

    public function test_customer_token_cannot_reach_admin_me(): void
    {
        $c = $this->person('customer');
        Sanctum::actingAs($c, ['customer']);
        $this->getJson('/api/v1/admin/me')->assertStatus(403);
    }

    public function test_staff_list_excludes_customers_and_needs_permission(): void
    {
        $owner = $this->person('super_admin');
        $this->person('customer', 'cust@t.test');
        $this->person('staff');

        $res = $this->as($owner)->getJson('/api/v1/admin/staff')->assertOk();
        $emails = collect($res->json('staff'))->pluck('email')->all();
        $this->assertContains('staff@t.test', $emails);
        $this->assertNotContains('cust@t.test', $emails);

        $this->as($this->person('manager'))->getJson('/api/v1/admin/staff')->assertStatus(403);
    }

    public function test_owner_creates_staff_who_can_then_log_in(): void
    {
        $this->as($this->person('super_admin'))->postJson('/api/v1/admin/staff', [
            'name' => 'Ali Support', 'email' => 'ali@t.test', 'password' => 'Secret123', 'role' => 'support',
        ])->assertStatus(201)->assertJsonPath('role', 'support')->assertJsonPath('active', true);

        $this->postJson('/api/v1/admin/login', ['email' => 'ali@t.test', 'password' => 'Secret123'])
            ->assertOk()->assertJsonPath('user.roles.0', 'support');
    }

    public function test_create_validates_email_role_and_password(): void
    {
        $owner = $this->person('super_admin');
        $this->person('staff', 'dup@t.test');

        $this->as($owner)->postJson('/api/v1/admin/staff', [
            'name' => 'X Y', 'email' => 'dup@t.test', 'password' => 'Secret123', 'role' => 'support',
        ])->assertStatus(422)->assertJsonValidationErrors('email');

        $this->as($owner)->postJson('/api/v1/admin/staff', [
            'name' => 'X Y', 'email' => 'new@t.test', 'password' => 'Secret123', 'role' => 'customer',
        ])->assertStatus(422)->assertJsonValidationErrors('role');

        $this->as($owner)->postJson('/api/v1/admin/staff', [
            'name' => 'X Y', 'email' => 'new@t.test', 'password' => 'short', 'role' => 'staff',
        ])->assertStatus(422)->assertJsonValidationErrors('password');
    }

    public function test_role_can_be_changed(): void
    {
        $owner = $this->person('super_admin');
        $s = $this->person('staff');

        $this->as($owner)->putJson("/api/v1/admin/staff/{$s->id}", ['role' => 'manager'])
            ->assertOk()->assertJsonPath('role', 'manager');
        $this->assertTrue($s->fresh()->hasRole('manager'));
    }

    public function test_last_super_admin_cannot_be_demoted_or_deactivated(): void
    {
        $owner = $this->person('super_admin');
        $this->person('staff');

        $this->as($owner)->putJson("/api/v1/admin/staff/{$owner->id}", ['role' => 'manager'])
            ->assertStatus(422)->assertJsonValidationErrors('role');

        $second = $this->person('super_admin', 'second@t.test');
        $this->as($second)->postJson("/api/v1/admin/staff/{$owner->id}/active", ['active' => false])->assertOk();
        // ab second hi akela active super admin hai
        $this->as($owner)->postJson("/api/v1/admin/staff/{$second->id}/active", ['active' => false])
            ->assertStatus(422)->assertJsonValidationErrors('role');
        $this->assertTrue((bool) $second->fresh()->is_active);
    }

    public function test_cannot_deactivate_yourself(): void
    {
        $owner = $this->person('super_admin');
        $this->person('super_admin', 'other@t.test');

        $this->as($owner)->postJson("/api/v1/admin/staff/{$owner->id}/active", ['active' => false])
            ->assertStatus(422)->assertJsonValidationErrors('active');
    }

    public function test_deactivating_revokes_tokens_and_blocks_login(): void
    {
        $owner = $this->person('super_admin');
        $s = $this->person('staff');
        $s->createToken('admin', ['admin']);
        $this->assertSame(1, $s->tokens()->count());

        $this->as($owner)->postJson("/api/v1/admin/staff/{$s->id}/active", ['active' => false])
            ->assertOk()->assertJsonPath('active', false);

        $this->assertSame(0, $s->tokens()->count());
        $this->postJson('/api/v1/admin/login', ['email' => 'staff@t.test', 'password' => 'Secret123'])->assertStatus(401);
    }

    public function test_roles_endpoint_lists_permissions(): void
    {
        $res = $this->as($this->person('super_admin'))->getJson('/api/v1/admin/roles')->assertOk();
        $names = collect($res->json('roles'))->pluck('name')->all();
        $this->assertContains('manager', $names);
        $this->assertNotContains('customer', $names);
        $this->assertContains('users.manage', $res->json('permissions'));
    }
}
