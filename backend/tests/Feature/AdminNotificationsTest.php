<?php

namespace Tests\Feature;

use App\Models\ContactMessage;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ReturnRequest;
use App\Models\Review;
use App\Models\SwatchRequest;
use App\Models\User;
use App\Models\WholesaleInquiry;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Laravel\Sanctum\Sanctum;
use Tests\DatabaseTestCase;

class AdminNotificationsTest extends DatabaseTestCase
{
    private int $n = 0;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(CatalogSeeder::class);
    }

    private function user(string $role, string $prefix): User
    {
        $this->n++;
        $u = User::create([
            'name' => "Bell User{$this->n}", 'email' => "{$prefix}{$this->n}@example.com",
            'phone' => '0320000' . str_pad((string) $this->n, 4, '0', STR_PAD_LEFT), 'password' => 'secret123',
        ]);
        $u->assignRole($role);
        return $u;
    }

    private function act(string $role): void
    {
        Sanctum::actingAs($this->user($role, 'bell'), ['admin']);
    }

    private function place(string $payment = 'ibft'): Order
    {
        $v = ProductVariant::with('product')->get()->first(fn ($x) => $x->is_active && $x->product && $x->product->status === 'active');
        $this->postJson('/api/v1/orders', [
            'fullName' => 'Test Buyer', 'phone' => '03001234567', 'city' => 'Karachi',
            'address' => 'House 1, Block 2, Test Area', 'payment' => $payment, 'delivery' => 'standard',
            'lines' => [['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]],
        ])->assertCreated();
        return Order::latest('id')->firstOrFail();
    }

    /** Har source ka ek kaam: 7 items, badge total 7 (messages = contact + swatch = 2). */
    private function seedAll(): Order
    {
        $o = $this->place('ibft');
        Payment::where('order_id', $o->id)->update(['status' => 'awaiting_verification']);
        ReturnRequest::create(['order_id' => $o->id, 'type' => 'exchange', 'reason' => 'Wrong shade', 'status' => 'pending']);
        Review::create([
            'product_id' => Product::firstOrFail()->id, 'user_id' => $this->user('customer', 'buyer')->id,
            'rating' => 5, 'body' => 'Great fabric here.', 'status' => 'pending',
        ]);
        ContactMessage::create(['name' => 'Ali', 'subject' => 'Delivery time', 'message' => 'How long to Quetta?', 'status' => 'new']);
        SwatchRequest::create(['name' => 'Farhan', 'phone' => '03001112223', 'city' => 'Lahore', 'address_line' => 'House 5, Johar Town', 'status' => 'new']);
        WholesaleInquiry::create(['business_name' => 'Noor Cloth House', 'contact_name' => 'Imran', 'phone' => '03005551234', 'city' => 'Hyderabad', 'status' => 'new']);
        return $o;
    }

    private function types($res): array
    {
        return collect($res->json('items'))->pluck('type')->sort()->values()->all();
    }

    public function test_guest_and_customer_tokens_are_rejected(): void
    {
        $this->getJson('/api/v1/admin/notifications')->assertStatus(401);

        Sanctum::actingAs($this->user('customer', 'cust'), ['customer']);
        $this->getJson('/api/v1/admin/notifications')->assertStatus(403);
    }

    public function test_manager_sees_every_kind_with_the_badge_counts(): void
    {
        $this->seedAll();
        $this->act('manager');

        $res = $this->getJson('/api/v1/admin/notifications')->assertOk()
            ->assertJsonPath('total', 7)
            ->assertJsonPath('counts.orders', 1)->assertJsonPath('counts.payments', 1)
            ->assertJsonPath('counts.returns', 1)->assertJsonPath('counts.reviews', 1)
            ->assertJsonPath('counts.messages', 2)->assertJsonPath('counts.leads', 1)
            ->assertJsonCount(7, 'items');

        $this->assertSame(
            ['message.new', 'order.new', 'payment.verify', 'return.pending', 'review.pending', 'swatch.new', 'wholesale.new'],
            $this->types($res)
        );
    }

    public function test_item_has_type_title_link_and_created_at_only(): void
    {
        $o = $this->seedAll();
        $this->act('manager');

        $res = $this->getJson('/api/v1/admin/notifications')->assertOk();
        $item = collect($res->json('items'))->firstWhere('type', 'order.new');

        $this->assertEqualsCanonicalizing(['type', 'title', 'link', 'createdAt'], array_keys($item));
        $this->assertSame('/admin/orders/' . $o->order_number, $item['link']);
        $this->assertStringContainsString($o->order_number, $item['title']);
        $this->assertNotEmpty($item['createdAt']);
    }

    public function test_staff_only_sees_orders(): void
    {
        $this->seedAll();
        $this->act('staff');

        $res = $this->getJson('/api/v1/admin/notifications')->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('counts.payments', 0)->assertJsonPath('counts.returns', 0)
            ->assertJsonPath('counts.reviews', 0)->assertJsonPath('counts.messages', 0)->assertJsonPath('counts.leads', 0);

        $this->assertSame(['order.new'], $this->types($res));
    }

    public function test_support_sees_everything_except_payments(): void
    {
        $this->seedAll();
        $this->act('support');

        $res = $this->getJson('/api/v1/admin/notifications')->assertOk()->assertJsonPath('counts.payments', 0);

        $this->assertSame(
            ['message.new', 'order.new', 'return.pending', 'review.pending', 'swatch.new', 'wholesale.new'],
            $this->types($res)
        );
    }

    public function test_only_the_latest_ten_are_listed_newest_first(): void
    {
        for ($i = 0; $i < 12; $i++) {
            $m = ContactMessage::create(['name' => 'Ali', 'subject' => "Subject {$i}", 'message' => 'Hello there', 'status' => 'new']);
            $m->forceFill(['created_at' => now()->subMinutes($i)])->save();
        }
        $this->act('manager');

        $this->getJson('/api/v1/admin/notifications')->assertOk()
            ->assertJsonCount(10, 'items')
            ->assertJsonPath('total', 12)->assertJsonPath('counts.messages', 12)
            ->assertJsonPath('items.0.title', 'New message - Subject 0')
            ->assertJsonPath('items.9.title', 'New message - Subject 9');
    }

    public function test_handled_items_drop_off_the_list(): void
    {
        $m = ContactMessage::create(['name' => 'Ali', 'subject' => 'Hello', 'message' => 'Question', 'status' => 'new']);
        $this->act('manager');

        $this->getJson('/api/v1/admin/notifications')->assertOk()->assertJsonCount(1, 'items')->assertJsonPath('total', 1);

        $m->update(['status' => 'resolved']);
        $this->getJson('/api/v1/admin/notifications')->assertOk()->assertJsonCount(0, 'items')->assertJsonPath('total', 0);
    }

    public function test_message_without_a_subject_uses_the_senders_name(): void
    {
        ContactMessage::create(['name' => 'Sara', 'message' => 'Do you ship abroad?', 'status' => 'new']);
        $this->act('manager');

        $this->getJson('/api/v1/admin/notifications')->assertOk()->assertJsonPath('items.0.title', 'New message - Sara');
    }
}