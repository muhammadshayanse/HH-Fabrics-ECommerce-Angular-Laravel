<?php

namespace Tests\Feature;

use App\Models\Coupon;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentProof;
use App\Models\ProductVariant;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\DatabaseTestCase;

class PaymentsAndCouponsTest extends DatabaseTestCase
{
    private int $n = 0;
    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(CatalogSeeder::class);
    }

    // ---------------- helpers ----------------

    private function customer(): User
    {
        $this->n++;
        $u = User::create(['name' => "Shopper Number{$this->n}", 'email' => "shopper{$this->n}@example.com", 'phone' => '0300000000' . $this->n, 'password' => 'secret123']);
        $u->assignRole('customer');
        return $u;
    }

    private function staff(string $role): User
    {
        $this->n++;
        $u = User::create(['name' => "Staff Number{$this->n}", 'email' => "staff{$this->n}@example.com", 'phone' => '0310000000' . $this->n, 'password' => 'secret123']);
        $u->assignRole($role);
        return $u;
    }

    private function variant(): ProductVariant
    {
        return ProductVariant::with('product')->get()->first(fn ($v) => $v->is_active && $v->product && $v->product->status === 'active');
    }

    private function lines(): array
    {
        return [['variantId' => $this->variant()->id, 'length' => 'suit', 'qty' => 1]];
    }

    private function orderBody(array $over = []): array
    {
        return array_merge([
            'fullName' => 'Test Buyer', 'phone' => '03001234567', 'city' => 'Karachi',
            'address' => 'House 1, Block 2, Test Area', 'payment' => 'cod', 'delivery' => 'standard', 'lines' => $this->lines(),
        ], $over);
    }

    private function coupon(array $over = []): Coupon
    {
        return Coupon::create(array_merge(['code' => 'SAVE10', 'type' => 'percent', 'value' => 10, 'min_subtotal' => 0, 'is_active' => true], $over));
    }

    private function price(): int
    {
        return (int) $this->variant()->price;
    }

    private function ibftOrder(): Order
    {
        $this->postJson('/api/v1/orders', $this->orderBody(['payment' => 'ibft']))->assertCreated();
        return Order::latest('id')->firstOrFail();
    }

    private function png(string $name = 'proof.png'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, base64_decode(self::PNG));
    }

    private function upload(Order $o, array $over = [])
    {
        return $this->post("/api/v1/orders/{$o->order_number}/payment-proof", array_merge([
            'phone' => '03001234567', 'reference' => 'TXN-998877', 'proof' => $this->png(),
        ], $over), ['Accept' => 'application/json']);
    }

    private function awaitingOrder(): Order
    {
        $o = $this->ibftOrder();
        $this->upload($o)->assertCreated();
        return $o->fresh();
    }

    private function paymentOf(Order $o): Payment
    {
        return Payment::where('order_id', $o->id)->firstOrFail();
    }

    // ---------------- coupons ----------------

    public function test_percent_coupon_reduces_the_total(): void
    {
        $this->coupon();
        $price = $this->price();

        $this->postJson('/api/v1/orders', $this->orderBody(['couponCode' => 'save10']))->assertCreated();

        $o = Order::latest('id')->firstOrFail();
        $discount = intdiv($price * 10, 100);
        $this->assertSame($discount, (int) $o->discount_total);
        $this->assertSame($price - $discount + (int) $o->delivery_fee, (int) $o->total);
        $this->assertSame('SAVE10', $o->coupon_code);
        $this->assertDatabaseHas('coupon_usages', ['order_id' => $o->id, 'discount_amount' => $discount]);
        $this->assertSame((int) $o->total, (int) $this->paymentOf($o)->amount);
    }

    public function test_expired_coupon_is_refused_and_no_order_is_created(): void
    {
        $this->coupon(['expires_at' => now()->subDay()]);

        $this->postJson('/api/v1/orders', $this->orderBody(['couponCode' => 'SAVE10']))->assertStatus(422);
        $this->assertSame(0, Order::count());
    }

    public function test_minimum_order_is_enforced(): void
    {
        $this->coupon(['min_subtotal' => $this->price() + 1000]);

        $this->postJson('/api/v1/orders', $this->orderBody(['couponCode' => 'SAVE10']))->assertStatus(422);
        $this->assertSame(0, Order::count());
    }

    public function test_usage_limit_is_enforced(): void
    {
        $this->coupon(['usage_limit' => 1]);

        $this->postJson('/api/v1/orders', $this->orderBody(['couponCode' => 'SAVE10']))->assertCreated();
        $this->postJson('/api/v1/orders', $this->orderBody(['couponCode' => 'SAVE10']))->assertStatus(422);
    }

    public function test_per_user_limit_is_enforced_and_guests_must_sign_in(): void
    {
        $this->coupon(['per_user_limit' => 1]);

        $this->postJson('/api/v1/orders', $this->orderBody(['couponCode' => 'SAVE10']))->assertStatus(422);

        Sanctum::actingAs($this->customer(), ['customer']);
        $this->postJson('/api/v1/orders', $this->orderBody(['couponCode' => 'SAVE10']))->assertCreated();
        $this->postJson('/api/v1/orders', $this->orderBody(['couponCode' => 'SAVE10']))->assertStatus(422);
    }

    public function test_cancelling_an_order_frees_the_coupon(): void
    {
        $this->coupon(['usage_limit' => 1]);
        Sanctum::actingAs($this->customer(), ['customer']);

        $this->postJson('/api/v1/orders', $this->orderBody(['couponCode' => 'SAVE10']))->assertCreated();
        $o = Order::latest('id')->firstOrFail();

        $this->postJson("/api/v1/orders/{$o->order_number}/cancel", ['reason' => 'Changed my mind'])->assertOk();
        $this->postJson('/api/v1/orders', $this->orderBody(['couponCode' => 'SAVE10']))->assertCreated();
    }

    public function test_validate_endpoint_returns_the_discount(): void
    {
        $this->coupon();
        $price = $this->price();

        $this->postJson('/api/v1/coupons/validate', ['code' => 'SAVE10', 'lines' => $this->lines()])
            ->assertOk()->assertJsonPath('valid', true)->assertJsonPath('discount', intdiv($price * 10, 100));

        $this->postJson('/api/v1/coupons/validate', ['code' => 'NOPE', 'lines' => $this->lines()])
            ->assertOk()->assertJsonPath('valid', false);
    }

    public function test_fixed_coupon_never_exceeds_the_subtotal(): void
    {
        $this->coupon(['code' => 'BIG', 'type' => 'fixed', 'value' => 999999]);
        $price = $this->price();

        $this->postJson('/api/v1/orders', $this->orderBody(['couponCode' => 'BIG']))->assertCreated();

        $o = Order::latest('id')->firstOrFail();
        $this->assertSame($price, (int) $o->discount_total);
        $this->assertSame((int) $o->delivery_fee, (int) $o->total);
    }

    // ---------------- payment proof ----------------

    public function test_guest_can_upload_a_proof_with_order_number_and_phone(): void
    {
        $o = $this->ibftOrder();

        $this->upload($o)->assertCreated()->assertJsonPath('status', 'awaiting_verification')->assertJsonPath('proofs', 1);

        $proof = PaymentProof::firstOrFail();
        Storage::disk('local')->assertExists($proof->path);
        $this->assertStringStartsWith('payment-proofs/', $proof->path);
        $this->assertNotSame('proof.png', basename($proof->path));
        $this->assertDatabaseHas('orders', ['id' => $o->id, 'payment_status' => 'awaiting_verification']);
        $this->assertSame('awaiting_verification', $this->paymentOf($o)->status);
    }

    public function test_wrong_phone_gets_a_404(): void
    {
        $o = $this->ibftOrder();

        $this->upload($o, ['phone' => '03009999999'])->assertNotFound();
        $this->assertSame(0, PaymentProof::count());
    }

    public function test_cash_on_delivery_orders_do_not_take_a_proof(): void
    {
        $this->postJson('/api/v1/orders', $this->orderBody())->assertCreated();
        $o = Order::latest('id')->firstOrFail();

        $this->upload($o)->assertStatus(422);
    }

    public function test_non_image_files_are_refused(): void
    {
        $o = $this->ibftOrder();

        $this->upload($o, ['proof' => UploadedFile::fake()->createWithContent('proof.png', '<?php echo 1;')])
            ->assertStatus(422)->assertJsonValidationErrors('proof');
        $this->assertSame(0, PaymentProof::count());
    }

    public function test_oversized_images_are_refused(): void
    {
        $o = $this->ibftOrder();
        $big = UploadedFile::fake()->createWithContent('big.png', base64_decode(self::PNG) . str_repeat('0', 5 * 1024 * 1024));

        $this->upload($o, ['proof' => $big])->assertStatus(422)->assertJsonValidationErrors('proof');
    }

    // ---------------- staff verification ----------------

    public function test_customer_token_cannot_reach_admin_payments(): void
    {
        $this->getJson('/api/v1/admin/payments')->assertUnauthorized();

        Sanctum::actingAs($this->customer(), ['customer']);
        $this->getJson('/api/v1/admin/payments')->assertForbidden();
    }

    public function test_staff_without_the_permission_cannot_verify(): void
    {
        $o = $this->awaitingOrder();
        $pay = $this->paymentOf($o);

        Sanctum::actingAs($this->staff('staff'), ['admin']);
        $this->postJson("/api/v1/admin/payments/{$pay->id}/verify", ['amountReceived' => (int) $pay->amount])->assertForbidden();
        $this->assertSame('awaiting_verification', $pay->fresh()->status);
    }

    public function test_manager_verifies_with_the_right_amount(): void
    {
        $o = $this->awaitingOrder();
        $pay = $this->paymentOf($o);
        $m = $this->staff('manager');

        Sanctum::actingAs($m, ['admin']);
        $this->postJson("/api/v1/admin/payments/{$pay->id}/verify", ['amountReceived' => (int) $pay->amount, 'note' => 'Seen in bank app'])
            ->assertOk()->assertJsonPath('status', 'verified');

        $this->assertDatabaseHas('payments', ['id' => $pay->id, 'status' => 'verified', 'verified_by' => $m->id]);
        $this->assertDatabaseHas('orders', ['id' => $o->id, 'payment_status' => 'paid']);
        $this->assertDatabaseHas('order_status_histories', ['order_id' => $o->id, 'kind' => 'payment', 'to_status' => 'paid']);
    }

    public function test_wrong_amount_is_refused(): void
    {
        $o = $this->awaitingOrder();
        $pay = $this->paymentOf($o);

        Sanctum::actingAs($this->staff('manager'), ['admin']);
        $this->postJson("/api/v1/admin/payments/{$pay->id}/verify", ['amountReceived' => (int) $pay->amount - 100])->assertStatus(422);
        $this->assertSame('awaiting_verification', $pay->fresh()->status);
    }

    public function test_a_payment_without_proof_cannot_be_verified(): void
    {
        $o = $this->ibftOrder();
        $pay = $this->paymentOf($o);

        Sanctum::actingAs($this->staff('manager'), ['admin']);
        $this->postJson("/api/v1/admin/payments/{$pay->id}/verify", ['amountReceived' => (int) $pay->amount])->assertStatus(422);
        $this->assertDatabaseHas('orders', ['id' => $o->id, 'payment_status' => 'unpaid']);
    }

    public function test_reject_needs_a_note_and_the_customer_can_upload_again(): void
    {
        $o = $this->awaitingOrder();
        $pay = $this->paymentOf($o);

        Sanctum::actingAs($this->staff('manager'), ['admin']);
        $this->postJson("/api/v1/admin/payments/{$pay->id}/reject", [])->assertStatus(422);
        $this->postJson("/api/v1/admin/payments/{$pay->id}/reject", ['note' => 'Amount not received'])->assertOk()->assertJsonPath('status', 'rejected');
        $this->assertDatabaseHas('orders', ['id' => $o->id, 'payment_status' => 'failed']);

        $this->upload($o, ['reference' => 'TXN-NEW-1234'])->assertCreated();
        $this->assertSame('awaiting_verification', $pay->fresh()->status);
        $this->assertSame(2, PaymentProof::count());
    }

    public function test_only_permitted_staff_can_download_the_private_proof(): void
    {
        $o = $this->awaitingOrder();
        $pay = $this->paymentOf($o);
        $proof = PaymentProof::firstOrFail();
        $url = "/api/v1/admin/payments/{$pay->id}/proofs/{$proof->id}";

        Sanctum::actingAs($this->customer(), ['customer']);
        $this->get($url)->assertForbidden();

        Sanctum::actingAs($this->staff('manager'), ['admin']);
        $this->get($url)->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');
    }
}