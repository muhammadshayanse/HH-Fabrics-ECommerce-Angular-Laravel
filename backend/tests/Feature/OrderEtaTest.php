<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\Shipment;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\DatabaseTestCase;

class OrderEtaTest extends DatabaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(CatalogSeeder::class);
        Carbon::setTestNow('2026-12-10 10:00:00');
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function setting(string $key, string $value, string $group = 'delivery'): void
    {
        DB::table('settings')->updateOrInsert(['key' => $key], ['value' => $value, 'type' => 'string', 'group' => $group, 'created_at' => now(), 'updated_at' => now()]);
    }

    private function place(string $delivery = 'standard'): Order
    {
        $v = ProductVariant::with('product')->get()->first(fn ($x) => $x->is_active && $x->product && $x->product->status === 'active');
        $this->postJson('/api/v1/orders', [
            'fullName' => 'Test Buyer', 'phone' => '03001234567', 'city' => 'Karachi',
            'address' => 'House 1, Block 2, Test Area', 'payment' => 'cod', 'delivery' => $delivery,
            'lines' => [['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]],
        ])->assertCreated();
        return Order::latest('id')->firstOrFail();
    }

    public function test_default_days_when_no_setting(): void
    {
        $o = $this->place();
        $this->assertSame(['from' => '2026-12-13', 'to' => '2026-12-15', 'late' => false], $o->etaRange());
        $e = $this->place('express');
        $this->assertSame(['from' => '2026-12-11', 'to' => '2026-12-12', 'late' => false], $e->etaRange());
    }

    public function test_days_come_from_settings_and_bad_values_fall_back(): void
    {
        $this->setting('delivery.standard_days', '2-4');
        $this->setting('delivery.express_days', '1');
        $this->assertSame(['from' => '2026-12-12', 'to' => '2026-12-14', 'late' => false], $this->place()->etaRange());
        $this->assertSame(['from' => '2026-12-11', 'to' => '2026-12-11', 'late' => false], $this->place('express')->etaRange());

        $this->setting('delivery.standard_days', 'soon');
        $this->assertSame('2026-12-13', $this->place()->etaRange()['from']);
    }

    public function test_late_flag_and_no_eta_once_finished(): void
    {
        $o = $this->place();
        Carbon::setTestNow('2026-12-25 10:00:00');
        $this->assertTrue($o->fresh()->etaRange()['late']);

        $o->update(['order_status' => 'delivered']);
        $this->assertNull($o->fresh()->etaRange());
    }

    public function test_customer_order_api_returns_raw_status_eta_and_shipment(): void
    {
        $u = User::create(['name' => 'Eta Buyer', 'email' => 'eta@example.com', 'phone' => '03005550001', 'password' => 'secret123']);
        $u->assignRole('customer');
        $o = $this->place();
        $o->update(['user_id' => $u->id]);
        Sanctum::actingAs($u, ['customer']);

        $this->getJson("/api/v1/orders/{$o->order_number}")->assertOk()
            ->assertJsonPath('rawStatus', 'pending')
            ->assertJsonPath('status', 'placed')
            ->assertJsonPath('eta.from', '2026-12-13')
            ->assertJsonPath('eta.to', '2026-12-15')
            ->assertJsonPath('shipment', null);

        Shipment::create(['order_id' => $o->id, 'courier' => 'TCS', 'tracking_number' => 'TCS-1', 'tracking_url' => 'https://example.com/t/1', 'status' => 'pending']);
        $this->getJson("/api/v1/orders")->assertOk()
            ->assertJsonPath('0.shipment.courier', 'TCS')
            ->assertJsonPath('0.shipment.trackingNumber', 'TCS-1');
    }

    public function test_public_settings_expose_delivery_days(): void
    {
        $this->setting('delivery.standard_days', '3-5');
        $this->setting('delivery.express_days', '1-2');
        $data = $this->getJson('/api/v1/settings/public')->assertOk()->json();
        $this->assertSame('3-5', $data['delivery.standard_days']);
        $this->assertSame('1-2', $data['delivery.express_days']);
    }
}