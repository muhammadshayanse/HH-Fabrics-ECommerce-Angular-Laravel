<?php

namespace Tests\Feature;

use App\Models\ContactMessage;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\Notifier;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\DatabaseTestCase;

class BellNotificationsTest extends DatabaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(CatalogSeeder::class);
    }

    private function orderBody(): array
    {
        $v = ProductVariant::with('product')->get()->first(fn ($x) => $x->is_active && $x->product && $x->product->status === 'active');
        return [
            'fullName' => 'Test Buyer', 'phone' => '03001234567', 'city' => 'Karachi',
            'address' => 'House 1, Block 2, Test Area', 'payment' => 'cod', 'delivery' => 'standard',
            'lines' => [['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]],
        ];
    }

    public function test_guest_sees_order_update_only_with_reference_and_phone(): void
    {
        $no = $this->postJson('/api/v1/orders', $this->orderBody())->assertCreated()->json('orderNo');

        $this->postJson('/api/v1/notifications/guest', ['items' => [['ref' => $no, 'phone' => '03001234567']]])
            ->assertOk()->assertJsonPath('unread', 1)->assertJsonPath('notifications.0.type', 'order');

        $this->postJson('/api/v1/notifications/guest', ['items' => [['ref' => $no, 'phone' => '03009999999']]])
            ->assertOk()->assertJsonPath('unread', 0)->assertJsonCount(0, 'notifications');
    }

    public function test_guest_can_mark_as_read(): void
    {
        $no = $this->postJson('/api/v1/orders', $this->orderBody())->assertCreated()->json('orderNo');
        $items = [['ref' => $no, 'phone' => '03001234567']];

        $this->postJson('/api/v1/notifications/guest/read', ['items' => $items])->assertOk();
        $this->postJson('/api/v1/notifications/guest', ['items' => $items])->assertOk()->assertJsonPath('unread', 0);
    }

    public function test_logged_in_customer_gets_own_notifications_only(): void
    {
        $u = User::create(['name' => 'Bell Customer', 'email' => 'bell1@example.com', 'phone' => '03007654321', 'password' => 'secret123']);
        $u->assignRole('customer');
        $other = User::create(['name' => 'Other Customer', 'email' => 'bell2@example.com', 'phone' => '03005550000', 'password' => 'secret123']);
        $other->assignRole('customer');

        Sanctum::actingAs($u);
        $this->postJson('/api/v1/orders', $this->orderBody())->assertCreated();
        $this->getJson('/api/v1/notifications')->assertOk()->assertJsonPath('unread', 1);

        $this->postJson('/api/v1/notifications/read', ['ids' => []])->assertOk();
        $this->getJson('/api/v1/notifications')->assertOk()->assertJsonPath('unread', 0);

        Sanctum::actingAs($other);
        $this->getJson('/api/v1/notifications')->assertOk()->assertJsonCount(0, 'notifications');
    }

    public function test_contact_reply_reaches_the_customer_bell(): void
    {
        $res = $this->postJson('/api/v1/contact', [
            'name' => 'Ali Khan', 'phone' => '03001112233', 'message' => 'Is this fabric available in navy?',
        ])->assertCreated();
        $ref = $res->json('reference');
        $this->assertMatchesRegularExpression('/^MSG-[A-Z0-9]{6}$/', $ref);

        $items = [['ref' => $ref, 'phone' => '03001112233']];
        $this->postJson('/api/v1/notifications/guest', ['items' => $items])->assertOk()->assertJsonCount(0, 'notifications');

        $m = ContactMessage::where('reference', $ref)->firstOrFail();
        $m->forceFill(['reply' => 'Yes, navy is in stock.', 'status' => 'replied', 'replied_at' => now()])->save();
        Notifier::contactReplied($m);

        $this->postJson('/api/v1/notifications/guest', ['items' => $items])
            ->assertOk()
            ->assertJsonPath('unread', 1)
            ->assertJsonPath('notifications.0.type', 'message')
            ->assertJsonPath('notifications.0.body', 'Yes, navy is in stock.')
            ->assertJsonPath('notifications.0.meta.yourMessage', 'Is this fabric available in navy?');

        $this->postJson('/api/v1/notifications/guest', ['items' => [['ref' => $ref, 'phone' => '03008888888']]])
            ->assertOk()->assertJsonCount(0, 'notifications');
    }
}