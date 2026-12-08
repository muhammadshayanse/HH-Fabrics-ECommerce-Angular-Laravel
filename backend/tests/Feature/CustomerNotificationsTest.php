<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\ReturnRequest;
use App\Models\Shipment;
use App\Models\User;
use App\Notifications\CustomerNotice;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Laravel\Sanctum\Sanctum;
use Tests\DatabaseTestCase;

class CustomerNotificationsTest extends DatabaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(CatalogSeeder::class);
    }

    private function user(int $n): User
    {
        $u = User::create(['name' => "Notice Buyer{$n}", 'email' => "notice{$n}@example.com", 'phone' => '0300555000' . $n, 'password' => 'secret123']);
        $u->assignRole('customer');
        return $u;
    }

    private function guestOrder(): Order
    {
        $v = ProductVariant::with('product')->get()->first(fn ($x) => $x->is_active && $x->product && $x->product->status === 'active');
        $this->postJson('/api/v1/orders', [
            'fullName' => 'Test Buyer', 'phone' => '03001234567', 'city' => 'Karachi',
            'address' => 'House 1, Block 2, Test Area', 'payment' => 'cod', 'delivery' => 'standard',
            'lines' => [['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]],
        ])->assertCreated();
        return Order::latest('id')->firstOrFail();
    }

    private function orderFor(User $u): Order
    {
        $o = $this->guestOrder();
        $o->update(['user_id' => $u->id]);
        return $o;
    }

    public function test_status_changes_notify_the_order_owner(): void
    {
        $u = $this->user(1);
        $o = $this->orderFor($u);
        Shipment::create(['order_id' => $o->id, 'courier' => 'TCS', 'tracking_number' => 'TCS-9', 'status' => 'pending']);

        foreach (['confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered'] as $s) {
            $o->update(['order_status' => $s]);
        }

        Sanctum::actingAs($u, ['customer']);
        $list = $this->getJson('/api/v1/notifications')->assertOk()->assertJsonCount(5)->json();
        $this->assertEqualsCanonicalizing(
            ['order.confirmed', 'order.packed', 'order.shipped', 'order.out_for_delivery', 'order.delivered'],
            array_column($list, 'type')
        );
        $this->assertSame($o->order_number, $list[0]['orderNo']);
        $this->assertNull($list[0]['readAt']);

        $shipped = collect($list)->firstWhere('type', 'order.shipped');
        $this->assertStringContainsString('TCS-9', $shipped['body']);

        $this->getJson('/api/v1/notifications/unread-count')->assertOk()->assertJsonPath('count', 5);
    }

    public function test_guest_orders_create_no_notifications(): void
    {
        $o = $this->guestOrder();
        $o->update(['order_status' => 'confirmed']);
        $this->assertDatabaseCount('notifications', 0);
    }

    public function test_cancel_notification_has_the_reason(): void
    {
        $u = $this->user(2);
        $o = $this->orderFor($u);
        $o->update(['order_status' => 'cancelled', 'cancel_reason' => 'Customer asked']);

        Sanctum::actingAs($u, ['customer']);
        $this->getJson('/api/v1/notifications')->assertOk()
            ->assertJsonPath('0.type', 'order.cancelled')
            ->assertJsonPath('0.title', 'Order cancelled');
        $this->assertStringContainsString('Customer asked', $this->getJson('/api/v1/notifications')->json('0.body'));
    }

    public function test_users_only_see_and_touch_their_own(): void
    {
        $a = $this->user(3);
        $b = $this->user(4);
        $o = $this->orderFor($a);
        $o->update(['order_status' => 'confirmed']);

        Sanctum::actingAs($a, ['customer']);
        $id = $this->getJson('/api/v1/notifications')->assertOk()->assertJsonCount(1)->json('0.id');

        Sanctum::actingAs($b, ['customer']);
        $this->getJson('/api/v1/notifications')->assertOk()->assertJsonCount(0);
        $this->getJson('/api/v1/notifications/unread-count')->assertJsonPath('count', 0);
        $this->postJson("/api/v1/notifications/{$id}/read")->assertNotFound();
    }

    public function test_mark_read_and_read_all(): void
    {
        $u = $this->user(5);
        $o = $this->orderFor($u);
        $o->update(['order_status' => 'confirmed']);
        $o->update(['order_status' => 'packed']);

        Sanctum::actingAs($u, ['customer']);
        $list = $this->getJson('/api/v1/notifications')->assertOk()->json();
        $this->getJson('/api/v1/notifications/unread-count')->assertJsonPath('count', 2);

        $this->postJson("/api/v1/notifications/{$list[0]['id']}/read")->assertOk()->assertJsonPath('id', $list[0]['id']);
        $this->getJson('/api/v1/notifications/unread-count')->assertJsonPath('count', 1);

        $this->postJson('/api/v1/notifications/read-all')->assertOk()->assertJsonPath('count', 0);
        $this->getJson('/api/v1/notifications/unread-count')->assertJsonPath('count', 0);
        $this->assertNotNull($this->getJson('/api/v1/notifications')->json('1.readAt'));
    }

    public function test_return_decision_notifies_the_customer(): void
    {
        $u = $this->user(6);
        $o = $this->orderFor($u);
        $r = ReturnRequest::create(['order_id' => $o->id, 'user_id' => $u->id, 'type' => 'exchange', 'reason' => 'Colour looks different', 'details' => null, 'status' => 'pending']);
        $r->update(['status' => 'approved']);

        Sanctum::actingAs($u, ['customer']);
        $this->getJson('/api/v1/notifications')->assertOk()->assertJsonCount(1)
            ->assertJsonPath('0.type', 'return.approved')
            ->assertJsonPath('0.title', 'Exchange request approved')
            ->assertJsonPath('0.orderNo', $o->order_number);
    }

    public function test_list_is_limited_to_the_last_30(): void
    {
        $u = $this->user(7);
        for ($i = 0; $i < 35; $i++) {
            $u->notify(new CustomerNotice(['type' => 'order.confirmed', 'title' => 'T', 'body' => 'B', 'orderNo' => 'HH-1']));
        }
        Sanctum::actingAs($u, ['customer']);
        $this->getJson('/api/v1/notifications')->assertOk()->assertJsonCount(30);
        $this->getJson('/api/v1/notifications/unread-count')->assertJsonPath('count', 35);
    }

    public function test_login_is_required(): void
    {
        $this->getJson('/api/v1/notifications')->assertStatus(401);
        $this->getJson('/api/v1/notifications/unread-count')->assertStatus(401);
        $this->postJson('/api/v1/notifications/read-all')->assertStatus(401);
    }
}