<?php

namespace Tests\Feature;

use App\Models\ProductVariant;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Tests\DatabaseTestCase;

class BlockedGuestCheckoutTest extends DatabaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(CatalogSeeder::class);
    }

    private function blocked(string $phone, string $email): User
    {
        $u = User::create(['name' => 'Blocked Buyer', 'email' => $email, 'phone' => $phone, 'password' => 'secret123']);
        $u->assignRole('customer');
        $u->forceFill(['is_active' => false])->save();
        return $u;
    }

    private function body(array $over = []): array
    {
        $v = ProductVariant::with('product')->get()->first(fn ($x) => $x->is_active && $x->product && $x->product->status === 'active');
        return array_merge([
            'fullName' => 'Guest Buyer', 'phone' => '03001234567', 'city' => 'Karachi',
            'address' => 'House 1, Block 2, Test Area', 'payment' => 'cod', 'delivery' => 'standard',
            'lines' => [['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]],
        ], $over);
    }

    public function test_guest_with_a_blocked_customers_phone_is_refused(): void
    {
        $this->blocked('03001234567', 'blocked@example.com');

        $this->postJson('/api/v1/orders', $this->body())->assertForbidden();
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_guest_with_a_blocked_customers_email_is_refused(): void
    {
        $this->blocked('03009998887', 'blocked@example.com');

        $this->postJson('/api/v1/orders', $this->body(['email' => 'Blocked@Example.com']))->assertForbidden();
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_other_guests_are_not_affected(): void
    {
        $this->blocked('03001234567', 'blocked@example.com');

        $this->postJson('/api/v1/orders', $this->body(['phone' => '03111234567']))->assertCreated();
    }
}