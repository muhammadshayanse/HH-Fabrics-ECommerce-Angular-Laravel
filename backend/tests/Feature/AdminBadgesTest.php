<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminBadgesTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $role): User
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        $u = User::factory()->create();
        $u->forceFill(['is_active' => true])->save();
        $u->assignRole($role);
        return $u;
    }

    public function test_guest_is_refused(): void
    {
        $this->getJson('/api/v1/admin/badges')->assertStatus(401);
    }

    public function test_customer_token_is_refused(): void
    {
        Sanctum::actingAs($this->user('customer'), ['customer']);
        $res = $this->getJson('/api/v1/admin/badges');
        $this->assertContains($res->getStatusCode(), [401, 403]);
    }

    public function test_staff_gets_all_keys_as_numbers(): void
    {
        Sanctum::actingAs($this->user('manager'), ['admin']);
        $this->getJson('/api/v1/admin/badges')->assertOk()
            ->assertExactJson(['orders' => 0, 'payments' => 0, 'returns' => 0, 'reviews' => 0, 'messages' => 0, 'leads' => 0]);
    }
}