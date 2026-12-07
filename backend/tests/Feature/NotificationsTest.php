<?php

namespace Tests\Feature;

use App\Mail\HhMail;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\ReturnRequest;
use App\Models\Shipment;
use App\Models\User;
use App\Models\VariantStock;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Tests\DatabaseTestCase;

class NotificationsTest extends DatabaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(CatalogSeeder::class);
        $this->setting('store.email', 'shop@example.com');
        Mail::fake();
    }

    private function setting(string $key, string $value): void
    {
        DB::table('settings')->updateOrInsert(['key' => $key], ['value' => $value, 'type' => 'string', 'group' => 'test', 'created_at' => now(), 'updated_at' => now()]);
    }

    private function place(array $over = [], string $payment = 'cod'): Order
    {
        $v = ProductVariant::with('product')->get()->first(fn ($x) => $x->is_active && $x->product && $x->product->status === 'active');
        $this->postJson('/api/v1/orders', array_merge([
            'fullName' => 'Test Buyer', 'phone' => '03001234567', 'email' => 'buyer@example.com', 'city' => 'Karachi',
            'address' => 'House 1, Block 2, Test Area', 'payment' => $payment, 'delivery' => 'standard',
            'lines' => [['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]],
        ], $over))->assertCreated();
        return Order::latest('id')->firstOrFail();
    }

    private function to(string $email, string $needle): \Closure
    {
        return fn (HhMail $m) => $m->hasTo($email) && str_contains($m->subjectLine, $needle);
    }

    public function test_order_placed_emails_customer_and_store(): void
    {
        $o = $this->place();
        Mail::assertQueued(HhMail::class, 2);
        Mail::assertQueued(HhMail::class, $this->to('buyer@example.com', 'We received your order ' . $o->order_number));
        Mail::assertQueued(HhMail::class, $this->to('shop@example.com', 'New order ' . $o->order_number));
    }

    public function test_store_switch_off_skips_store_email_only(): void
    {
        $this->setting('notify.private_rules', json_encode(['newOrder' => false]));
        $this->place();
        Mail::assertQueued(HhMail::class, 1);
        Mail::assertNotQueued(HhMail::class, fn (HhMail $m) => $m->hasTo('shop@example.com'));
    }

    public function test_order_without_customer_email_only_notifies_store(): void
    {
        $this->place(['email' => null]);
        Mail::assertQueued(HhMail::class, 1);
        Mail::assertQueued(HhMail::class, fn (HhMail $m) => $m->hasTo('shop@example.com'));
    }

    public function test_status_emails_reach_the_customer(): void
    {
        $o = $this->place();
        Shipment::create(['order_id' => $o->id, 'courier' => 'TCS', 'tracking_number' => 'TCS-1', 'status' => 'pending']);
        Mail::fake();

        $o->update(['order_status' => 'confirmed']);
        Mail::assertQueued(HhMail::class, $this->to('buyer@example.com', 'is confirmed'));

        $o->update(['order_status' => 'packed']);
        Mail::assertQueued(HhMail::class, 1);   // packed par email nahi

        $o->update(['order_status' => 'shipped']);
        Mail::assertQueued(HhMail::class, fn (HhMail $m) => $m->hasTo('buyer@example.com') && str_contains($m->subjectLine, 'on its way') && in_array('TCS-1', $m->rows, true));

        $o->update(['order_status' => 'delivered']);
        Mail::assertQueued(HhMail::class, $this->to('buyer@example.com', 'was delivered'));
    }

    public function test_cancel_email_has_the_reason(): void
    {
        $o = $this->place();
        Mail::fake();
        $o->update(['order_status' => 'cancelled', 'cancel_reason' => 'Customer asked']);
        Mail::assertQueued(HhMail::class, fn (HhMail $m) => $m->hasTo('buyer@example.com')
            && str_contains($m->subjectLine, 'was cancelled')
            && collect($m->lines)->contains(fn ($l) => str_contains($l, 'Customer asked')));
    }

    public function test_payment_emails(): void
    {
        $o = $this->place([], 'ibft');
        DB::table('payments')->where('order_id', $o->id)->update(['notes' => 'Amount does not match']);
        Mail::fake();

        $o->update(['payment_status' => 'awaiting_verification']);
        Mail::assertQueued(HhMail::class, $this->to('shop@example.com', 'Payment proof uploaded'));
        Mail::assertNotQueued(HhMail::class, fn (HhMail $m) => $m->hasTo('buyer@example.com'));

        $o->update(['payment_status' => 'paid']);
        Mail::assertQueued(HhMail::class, $this->to('buyer@example.com', 'Payment received'));

        $o->update(['payment_status' => 'failed']);
        Mail::assertQueued(HhMail::class, fn (HhMail $m) => $m->hasTo('buyer@example.com')
            && str_contains($m->subjectLine, 'could not verify')
            && collect($m->lines)->contains(fn ($l) => str_contains($l, 'Amount does not match')));
    }

    public function test_cod_collected_cash_does_not_send_a_payment_email(): void
    {
        $o = $this->place();
        Mail::fake();
        $o->update(['payment_status' => 'paid']);
        Mail::assertNothingQueued();
    }

    public function test_contact_form_emails_the_store(): void
    {
        $this->postJson('/api/v1/contact', ['name' => 'Ali Khan', 'message' => 'Do you have navy in stock?'])->assertCreated();
        Mail::assertQueued(HhMail::class, $this->to('shop@example.com', 'New message from Ali Khan'));

        $this->setting('notify.private_rules', json_encode(['message' => false]));
        Mail::fake();
        $this->postJson('/api/v1/contact', ['name' => 'Sara', 'message' => 'Hello there'])->assertCreated();
        Mail::assertNothingQueued();
    }

    public function test_return_request_and_decision_emails(): void
    {
        $o = $this->place();
        $u = User::create(['name' => 'Return Buyer', 'email' => 'rb@example.com', 'phone' => '03009998877', 'password' => 'secret123']);
        Mail::fake();

        $r = ReturnRequest::create(['order_id' => $o->id, 'user_id' => $u->id, 'type' => 'exchange', 'reason' => 'Colour looks different', 'details' => null, 'status' => 'pending']);
        Mail::assertQueued(HhMail::class, $this->to('shop@example.com', 'New exchange request for ' . $o->order_number));
        Mail::assertQueued(HhMail::class, $this->to('buyer@example.com', 'We received your exchange request'));

        $r->update(['status' => 'approved']);
        Mail::assertQueued(HhMail::class, $this->to('buyer@example.com', 'is approved'));
    }

    public function test_low_stock_alert_fires_when_stock_crosses_the_limit(): void
    {
        $this->setting('stock.low_threshold', '5');
        $row = VariantStock::firstOrFail();
        VariantStock::where('variant_id', $row->variant_id)->update(['quantity_suits' => 0]);
        VariantStock::whereKey($row->id)->update(['quantity_suits' => 10]);
        $row->refresh();
        Mail::fake();

        $row->update(['quantity_suits' => 8]);
        Mail::assertNothingQueued();   // abhi limit se upar

        $row->update(['quantity_suits' => 3]);
        Mail::assertQueued(HhMail::class, fn (HhMail $m) => $m->hasTo('shop@example.com') && str_contains($m->subjectLine, 'Low stock'));
    }
}