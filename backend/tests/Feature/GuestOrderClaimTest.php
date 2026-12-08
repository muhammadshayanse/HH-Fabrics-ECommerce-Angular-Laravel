<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\GuestOrderClaim;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Tests\DatabaseTestCase;

class GuestOrderClaimTest extends DatabaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(CatalogSeeder::class);
    }

    private function customer(string $email, string $phone, bool $verified = false, string $role = 'customer'): User
    {
        $u = User::create(['name' => 'Claim Buyer', 'email' => $email, 'phone' => $phone, 'password' => 'secret123']);
        $u->assignRole($role);
        $u->forceFill(['is_active' => true] + ($verified ? ['email_verified_at' => now()] : []))->save();
        return $u;
    }

    private function place(?string $email, string $phone = '03001234567'): Order
    {
        $v = ProductVariant::with('product')->get()->first(fn ($x) => $x->is_active && $x->product && $x->product->status === 'active');
        $this->postJson('/api/v1/orders', [
            'fullName' => 'Test Buyer', 'phone' => $phone, 'email' => $email, 'city' => 'Karachi',
            'address' => 'House 1, Block 2, Test Area', 'payment' => 'cod', 'delivery' => 'standard',
            'lines' => [['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]],
        ])->assertCreated();
        return Order::latest('id')->firstOrFail();
    }

    public function test_nothing_is_claimed_until_the_email_is_verified(): void
    {
        $o = $this->place('Buyer@Example.com');
        $u = $this->customer('buyer@example.com', '03005550101');

        $this->postJson('/api/v1/login', ['identifier' => 'buyer@example.com', 'password' => 'secret123'])->assertOk();
        $this->assertNull($o->fresh()->user_id);

        $u->forceFill(['email_verified_at' => now()])->save();   // observer: verify hote hi claim
        $this->assertSame($u->id, $o->fresh()->user_id);
        $this->assertDatabaseHas('audit_logs', ['action' => 'order.claimed', 'auditable_id' => $u->id]);
        $this->assertDatabaseCount('notifications', 0);
    }

    public function test_registering_with_a_guest_email_claims_nothing(): void
    {
        $o = $this->place('newbie@example.com', '03001112223');
        $this->postJson('/api/v1/register', ['name' => 'New Buyer', 'email' => 'newbie@example.com', 'phone' => '03001112223', 'password' => 'secret123'])->assertCreated();
        $this->assertNull($o->fresh()->user_id);
    }

    public function test_verified_customer_claims_on_login(): void
    {
        $u = $this->customer('verified@example.com', '03005550102', true);
        $o = $this->place('verified@example.com');
        $this->assertNull($o->fresh()->user_id);

        $this->postJson('/api/v1/login', ['identifier' => 'verified@example.com', 'password' => 'secret123'])->assertOk();
        $this->assertSame($u->id, $o->fresh()->user_id);
    }

    public function test_only_matching_guest_orders_are_claimed(): void
    {
        $mine = $this->place('mine@example.com');
        $other = $this->place('someone-else@example.com');
        $owned = $this->place('mine@example.com');
        $stranger = $this->customer('stranger@example.com', '03005550103');
        $owned->update(['user_id' => $stranger->id]);

        $u = $this->customer('mine@example.com', '03005550104');
        $u->forceFill(['email_verified_at' => now()])->saveQuietly();   // observer ko chalaye baghair verify, taake forUser ki ginti seedha check ho
        $this->assertSame(1, GuestOrderClaim::forUser($u));
        $this->assertSame($u->id, $mine->fresh()->user_id);
        $this->assertNull($other->fresh()->user_id);
        $this->assertSame($stranger->id, $owned->fresh()->user_id);
        $this->assertSame(0, GuestOrderClaim::forUser($u));   // dobara kuch nahi
    }

    public function test_phone_match_needs_a_verified_phone(): void
    {
        $o = $this->place(null, '03007778889');
        $u = $this->customer('phone@example.com', '03007778889');

        $this->assertSame(0, GuestOrderClaim::forUser($u));
        $this->assertNull($o->fresh()->user_id);

        $u->setAttribute('phone_verified_at', now());   // verification aane par ye column se aayega
        $this->assertSame(1, GuestOrderClaim::forUser($u));
        $this->assertSame($u->id, $o->fresh()->user_id);
    }

    public function test_staff_and_inactive_accounts_never_claim(): void
    {
        $o = $this->place('staffer@example.com');

        $staff = $this->customer('staffer@example.com', '03005550105', true, 'staff');
        $this->assertSame(0, GuestOrderClaim::forUser($staff));

        $off = $this->customer('off@example.com', '03005550106', true);
        $off->forceFill(['is_active' => false])->save();
        $this->assertSame(0, GuestOrderClaim::forUser($off));
        $this->assertNull($o->fresh()->user_id);
    }
}