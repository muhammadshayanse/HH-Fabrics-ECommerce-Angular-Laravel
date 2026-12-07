<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\DatabaseTestCase;

class AdminRolesLogsTest extends DatabaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        foreach (['orders.view', 'orders.manage', 'content.manage', 'users.manage', 'audit.view'] as $p) {
            Permission::findOrCreate($p, 'web');
        }
    }

    private function staff(array $perms, array $abilities = ['admin']): User
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();
        $role = Role::firstOrCreate(['name' => 'tester_' . md5(implode(',', $perms)), 'guard_name' => 'web']);
        foreach ($perms as $p) {
            $role->givePermissionTo(Permission::firstOrCreate(['name' => $p, 'guard_name' => 'web']));
        }
        $u = User::create([
            'name' => 'Test Staff', 'email' => 'staff' . uniqid() . '@test.test',
            'phone' => '03' . str_pad((string) random_int(0, 999999999), 9, '0', STR_PAD_LEFT), 'password' => 'secret123',
        ]);
        $u->assignRole($role);
        Sanctum::actingAs($u, $abilities);
        return $u;
    }

    private function newRole(string $label = 'Order and Dispatch Manager', array $perms = ['orders.view', 'orders.manage']): string
    {
        return $this->postJson('/api/v1/admin/roles', ['label' => $label, 'description' => 'Handles orders.', 'permissions' => $perms])
            ->assertCreated()->json('name');
    }

    // ================= roles =================
    public function test_roles_need_users_manage(): void
    {
        $this->getJson('/api/v1/admin/roles')->assertUnauthorized();
        $this->staff(['users.manage'], ['customer']);
        $this->getJson('/api/v1/admin/roles')->assertForbidden();
        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/roles')->assertForbidden();
        $this->postJson('/api/v1/admin/roles', ['label' => 'Some Role'])->assertForbidden();
        $this->putJson('/api/v1/admin/roles/anything', ['label' => 'Some Role'])->assertForbidden();
        $this->deleteJson('/api/v1/admin/roles/anything')->assertForbidden();
    }

    public function test_index_describes_roles(): void
    {
        Role::findOrCreate('super_admin', 'web');
        Role::findOrCreate('support', 'web');
        Role::findOrCreate('customer', 'web');
        $this->staff(['users.manage']);

        $res = $this->getJson('/api/v1/admin/roles')->assertOk();
        $rows = collect($res->json('roles'))->keyBy('name');
        $this->assertFalse($rows->has('customer'));
        $this->assertTrue($rows['super_admin']['locked']);
        $this->assertSame('Super Admin', $rows['super_admin']['label']);
        $this->assertTrue($rows['support']['system']);
        $this->assertFalse($rows['support']['locked']);
        $this->assertContains('users.manage', $res->json('permissions'));
    }

    public function test_create_custom_role(): void
    {
        $this->staff(['users.manage']);
        $this->postJson('/api/v1/admin/roles', ['label' => 'Order and Dispatch Manager', 'description' => 'Handles orders.', 'permissions' => ['orders.view', 'orders.manage']])
            ->assertCreated()->assertJsonPath('name', 'order_and_dispatch_manager')
            ->assertJsonPath('label', 'Order and Dispatch Manager')->assertJsonPath('description', 'Handles orders.')
            ->assertJsonPath('locked', false)->assertJsonPath('system', false)->assertJsonPath('users', 0)
            ->assertJsonPath('permissions', ['orders.manage', 'orders.view']);

        $role = Role::findByName('order_and_dispatch_manager', 'web');
        $this->assertTrue($role->hasPermissionTo('orders.manage'));
        $this->assertDatabaseHas('audit_logs', ['action' => 'role.create', 'auditable_id' => $role->id]);
    }

    public function test_create_role_validation(): void
    {
        Role::findOrCreate('manager', 'web');
        $this->staff(['users.manage']);
        $this->newRole('Editors Team');

        $this->postJson('/api/v1/admin/roles', ['label' => 'Editors Team'])->assertStatus(422)->assertJsonValidationErrors('label');
        $this->postJson('/api/v1/admin/roles', ['label' => 'Manager'])->assertStatus(422)->assertJsonValidationErrors('label');
        $this->postJson('/api/v1/admin/roles', ['label' => 'Super Admin'])->assertStatus(422)->assertJsonValidationErrors('label');
        $this->postJson('/api/v1/admin/roles', ['label' => 'Customer'])->assertStatus(422)->assertJsonValidationErrors('label');
        $this->postJson('/api/v1/admin/roles', ['label' => 'ab'])->assertStatus(422)->assertJsonValidationErrors('label');
        $this->postJson('/api/v1/admin/roles', ['label' => 'Bad Perms', 'permissions' => ['nuke.everything']])->assertStatus(422);
        $this->assertFalse(Role::where('name', 'bad_perms')->exists());
    }

    public function test_update_role_permissions_label_and_description(): void
    {
        $this->staff(['users.manage']);
        $name = $this->newRole();

        $this->putJson("/api/v1/admin/roles/{$name}", ['permissions' => ['content.manage'], 'label' => 'Dispatch Lead', 'description' => 'New text'])
            ->assertOk()->assertJsonPath('label', 'Dispatch Lead')->assertJsonPath('description', 'New text')
            ->assertJsonPath('permissions', ['content.manage']);

        $role = Role::findByName($name, 'web');
        $this->assertTrue($role->hasPermissionTo('content.manage'));
        $this->assertFalse($role->hasPermissionTo('orders.view'));
        $this->assertSame($name, $role->name);
        $this->assertDatabaseHas('audit_logs', ['action' => 'role.update', 'auditable_id' => $role->id]);

        $this->putJson("/api/v1/admin/roles/{$name}", ['permissions' => []])->assertOk()->assertJsonPath('permissions', []);
        $this->putJson("/api/v1/admin/roles/{$name}", [])->assertOk();
        $this->putJson("/api/v1/admin/roles/{$name}", ['permissions' => ['nuke.everything']])->assertStatus(422);
    }

    public function test_owner_role_is_locked_and_customer_role_is_hidden(): void
    {
        Role::findOrCreate('super_admin', 'web')->givePermissionTo('users.manage');
        Role::findOrCreate('customer', 'web');
        $this->staff(['users.manage']);

        $this->putJson('/api/v1/admin/roles/super_admin', ['permissions' => []])->assertStatus(422);
        $this->assertTrue(Role::findByName('super_admin', 'web')->hasPermissionTo('users.manage'));
        $this->putJson('/api/v1/admin/roles/customer', ['permissions' => ['orders.view']])->assertNotFound();
        $this->putJson('/api/v1/admin/roles/nope', ['permissions' => []])->assertNotFound();
    }

    public function test_delete_role_rules(): void
    {
        Role::findOrCreate('manager', 'web');
        $this->staff(['users.manage']);
        $name = $this->newRole('Temp Role');

        $holder = User::create(['name' => 'Holder', 'email' => 'h' . uniqid() . '@test.test', 'password' => 'secret123']);
        $holder->assignRole($name);
        $this->deleteJson("/api/v1/admin/roles/{$name}")->assertStatus(422);
        $this->assertTrue(Role::where('name', $name)->exists());

        $holder->removeRole($name);
        $this->deleteJson("/api/v1/admin/roles/{$name}")->assertNoContent();
        $this->assertFalse(Role::where('name', $name)->exists());
        $this->assertDatabaseHas('audit_logs', ['action' => 'role.delete']);

        $this->deleteJson('/api/v1/admin/roles/manager')->assertStatus(422);
        $this->deleteJson("/api/v1/admin/roles/{$name}")->assertNotFound();
    }

    // ================= activity logs =================
    private function log(string $action, ?int $user, int $id = 0): void
    {
        DB::table('audit_logs')->insert(['user_id' => $user, 'action' => $action, 'auditable_type' => 'x', 'auditable_id' => $id, 'created_at' => now()]);
    }

    public function test_logs_need_audit_view(): void
    {
        $this->getJson('/api/v1/admin/activity-logs')->assertUnauthorized();
        $this->staff(['audit.view'], ['customer']);
        $this->getJson('/api/v1/admin/activity-logs')->assertForbidden();
        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/activity-logs')->assertForbidden();
        $this->staff(['audit.view']);
        $this->getJson('/api/v1/admin/activity-logs')->assertOk();
    }

    public function test_logs_list_modules_filter_and_search(): void
    {
        $actor = $this->staff(['audit.view']);
        $this->log('order.status', $actor->id, 5);
        $this->log('inventory.adjust', $actor->id, 9);
        $this->log('banner.create', $actor->id, 2);
        $this->log('settings.update', null, 0);

        $res = $this->getJson('/api/v1/admin/activity-logs')->assertOk()->assertJsonCount(4, 'logs')->assertJsonPath('total', 4);
        $rows = collect($res->json('logs'));
        $this->assertSame('settings.update', $rows[0]['code']);
        $this->assertSame('Settings', $rows[0]['module']);
        $this->assertSame('System', $rows[0]['staff']);
        $this->assertSame('Settings update', $rows[0]['action']);

        $order = $rows->firstWhere('code', 'order.status');
        $this->assertSame('Orders', $order['module']);
        $this->assertSame('Order status (#5)', $order['action']);
        $this->assertSame('Test Staff', $order['staff']);
        $this->assertNotSame('', $order['role']);
        $this->assertSame('Inventory', $rows->firstWhere('code', 'inventory.adjust')['module']);
        $this->assertSame('Content', $rows->firstWhere('code', 'banner.create')['module']);
        $this->assertContains('Orders', $res->json('modules'));

        $this->getJson('/api/v1/admin/activity-logs?module=Orders')->assertOk()->assertJsonCount(1, 'logs');
        $this->getJson('/api/v1/admin/activity-logs?search=adjust')->assertOk()->assertJsonCount(1, 'logs');
        $this->getJson('/api/v1/admin/activity-logs?module=Nonsense')->assertOk()->assertJsonCount(4, 'logs');
    }

    public function test_logs_are_paginated_newest_first(): void
    {
        $actor = $this->staff(['audit.view']);
        for ($i = 1; $i <= 55; $i++) $this->log('order.status', $actor->id, $i);

        $p1 = $this->getJson('/api/v1/admin/activity-logs')->assertOk()->assertJsonCount(50, 'logs')
            ->assertJsonPath('lastPage', 2)->assertJsonPath('total', 55);
        $this->assertSame('Order status (#55)', $p1->json('logs.0.action'));
        $this->getJson('/api/v1/admin/activity-logs?page=2')->assertOk()->assertJsonCount(5, 'logs');
    }
}