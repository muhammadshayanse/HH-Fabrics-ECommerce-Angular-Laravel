<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Laravel\Sanctum\Sanctum;
use Tests\DatabaseTestCase;

class AdminOrdersTest extends DatabaseTestCase
{
    private int $n = 0;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(CatalogSeeder::class);
    }

    private function staff(string $role): User
    {
        $this->n++;
        $u = User::create(['name' => "Staff Number{$this->n}", 'email' => "ostaff{$this->n}@example.com", 'phone' => '0310000100' . $this->n, 'password' => 'secret123']);
        $u->assignRole($role);
        return $u;
    }

    private function act(User $u): void
    {
        Sanctum::actingAs($u, ['admin']);
    }

    private function place(string $payment = 'cod'): Order
    {
        $v = ProductVariant::with('product')->get()->first(fn ($x) => $x->is_active && $x->product && $x->product->status === 'active');
        $this->postJson('/api/v1/orders', [
            'fullName' => 'Test Buyer', 'phone' => '03001234567', 'city' => 'Karachi',
            'address' => 'House 1, Block 2, Test Area', 'payment' => $payment, 'delivery' => 'standard',
            'lines' => [['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]],
        ])->assertCreated();
        return Order::latest('id')->firstOrFail();
    }

    private function setStatus(Order $o, string $to)
    {
        return $this->postJson("/api/v1/admin/orders/{$o->order_number}/status", ['status' => $to]);
    }

    public function test_guest_is_rejected_and_support_can_view_but_not_change(): void
    {
        $o = $this->place();
        $this->getJson('/api/v1/admin/orders')->assertStatus(401);

        $this->act($this->staff('support'));
        $this->getJson('/api/v1/admin/orders')->assertOk()->assertJsonPath('orders.0.orderNo', $o->order_number);
        $this->setStatus($o, 'confirmed')->assertStatus(403);
        $this->assertSame('pending', $o->fresh()->order_status);
    }

    public function test_list_filters_and_search(): void
    {
        $a = $this->place('cod');
        $this->place('ibft');
        $this->act($this->staff('manager'));

        $this->getJson('/api/v1/admin/orders?payment=cod')->assertOk()
            ->assertJsonCount(1, 'orders')->assertJsonPath('orders.0.orderNo', $a->order_number);
        $this->getJson('/api/v1/admin/orders?search=03001234567')->assertOk()->assertJsonCount(2, 'orders');
        $this->getJson('/api/v1/admin/orders?status=cancelled')->assertOk()->assertJsonCount(0, 'orders');
    }

    public function test_show_returns_items_payments_and_history(): void
    {
        $o = $this->place('ibft');
        $this->act($this->staff('manager'));
        $this->getJson("/api/v1/admin/orders/{$o->order_number}")->assertOk()
            ->assertJsonPath('orderNo', $o->order_number)
            ->assertJsonCount(1, 'items')
            ->assertJsonPath('payments.0.method', 'ibft')
            ->assertJsonPath('histories.0.kind', 'order');
    }

    public function test_cod_order_goes_through_every_step(): void
    {
        $o = $this->place('cod');
        $this->act($this->staff('manager'));

        $this->setStatus($o, 'shipped')->assertStatus(422);                 // step skip nahi
        $this->setStatus($o, 'confirmed')->assertOk()->assertJsonPath('status', 'confirmed');
        $this->setStatus($o, 'packed')->assertOk();
        $this->setStatus($o, 'shipped')->assertStatus(422);                 // tracking ke baghair nahi

        $this->putJson("/api/v1/admin/orders/{$o->order_number}/shipment", ['courier' => 'TCS', 'trackingNumber' => 'TCS-77120934'])
            ->assertOk()->assertJsonPath('shipment.trackingNumber', 'TCS-77120934');

        $this->setStatus($o, 'shipped')->assertOk()->assertJsonPath('status', 'shipped');
        $this->setStatus($o, 'delivered')->assertOk()->assertJsonPath('status', 'delivered');

        $fresh = $o->fresh();
        $this->assertNotNull($fresh->delivered_at);
        $this->assertSame('paid', $fresh->payment_status);
        $this->assertDatabaseHas('payments', ['order_id' => $o->id, 'status' => 'collected']);
        $this->assertDatabaseHas('shipments', ['order_id' => $o->id, 'status' => 'delivered']);
        $this->assertDatabaseHas('audit_logs', ['action' => 'order.status', 'auditable_id' => $o->id]);
        $this->setStatus($o, 'delivered')->assertStatus(422);
    }

    public function test_bank_transfer_needs_verified_payment_before_packing(): void
    {
        $o = $this->place('ibft');
        $this->act($this->staff('manager'));

        $this->setStatus($o, 'confirmed')->assertOk();
        $this->setStatus($o, 'packed')->assertStatus(422);

        $o->update(['payment_status' => 'paid']);
        $this->setStatus($o, 'packed')->assertOk();
    }

    public function test_cancel_works_once_and_blocks_further_steps(): void
    {
        $o = $this->place('cod');
        $this->act($this->staff('manager'));

        $this->postJson("/api/v1/admin/orders/{$o->order_number}/cancel", ['reason' => 'Customer asked'])
            ->assertOk()->assertJsonPath('status', 'cancelled');
        $this->postJson("/api/v1/admin/orders/{$o->order_number}/cancel", [])->assertStatus(422);
        $this->setStatus($o, 'confirmed')->assertStatus(422);
        $this->assertDatabaseHas('audit_logs', ['action' => 'order.cancel', 'auditable_id' => $o->id]);
    }

    public function test_shipments_list_follows_tabs(): void
    {
        $o = $this->place('cod');
        $this->act($this->staff('manager'));
        $this->setStatus($o, 'confirmed')->assertOk();
        $this->setStatus($o, 'packed')->assertOk();

        $this->getJson('/api/v1/admin/shipments?tab=ready')->assertOk()
            ->assertJsonCount(1, 'orders')->assertJsonPath('orders.0.orderNo', $o->order_number);
        $this->getJson('/api/v1/admin/shipments?tab=transit')->assertOk()->assertJsonCount(0, 'orders');
    }
}