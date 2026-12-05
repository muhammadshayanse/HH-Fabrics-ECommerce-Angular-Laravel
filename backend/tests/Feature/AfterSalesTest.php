<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Review;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Laravel\Sanctum\Sanctum;
use Tests\DatabaseTestCase;

class AfterSalesTest extends DatabaseTestCase
{
    private int $n = 0;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(CatalogSeeder::class);
    }

    private function buyer(): User
    {
        $this->n++;
        $u = User::create([
            'name' => "Buyer Number{$this->n}", 'email' => "buyer{$this->n}@example.com",
            'phone' => '0300000000' . $this->n, 'password' => 'secret123',
        ]);
        $u->assignRole('customer');
        return $u;
    }

    private function variant(?string $exceptSlug = null): ProductVariant
    {
        return ProductVariant::with('product')->get()->first(
            fn ($v) => $v->is_active && $v->product && $v->product->status === 'active' && $v->product->slug !== $exceptSlug
        );
    }

    private function deliveredOrder(User $u, int $daysAgo = 1): Order
    {
        Sanctum::actingAs($u);
        $this->postJson('/api/v1/orders', [
            'fullName' => 'Test Buyer', 'phone' => '03001234567', 'city' => 'Karachi',
            'address' => 'House 1, Block 2, Test Area', 'payment' => 'cod', 'delivery' => 'standard',
            'lines' => [['variantId' => $this->variant()->id, 'length' => 'suit', 'qty' => 1]],
        ])->assertCreated();

        $o = Order::latest('id')->firstOrFail();
        $o->update(['order_status' => 'delivered', 'delivered_at' => now()->subDays($daysAgo)]);
        return $o->fresh();
    }

    private function returnBody(array $over = []): array
    {
        return array_merge(['type' => 'return', 'reason' => 'Prefer a different shade', 'confirmUncut' => true], $over);
    }

    // ---------------- returns ----------------

    public function test_customer_can_request_a_return_within_the_window(): void
    {
        $u = $this->buyer();
        $o = $this->deliveredOrder($u, 2);

        $this->postJson("/api/v1/orders/{$o->order_number}/return", $this->returnBody())
            ->assertCreated()->assertJsonPath('status', 'pending');

        $this->assertDatabaseHas('return_requests', ['order_id' => $o->id, 'status' => 'pending']);
        $this->assertDatabaseCount('return_request_items', 1);
    }

    public function test_return_is_refused_after_the_7_day_window(): void
    {
        $u = $this->buyer();
        $o = $this->deliveredOrder($u, 8);

        $this->postJson("/api/v1/orders/{$o->order_number}/return", $this->returnBody())->assertStatus(422);
        $this->assertDatabaseCount('return_requests', 0);
    }

    public function test_return_needs_a_delivered_order(): void
    {
        $u = $this->buyer();
        $o = $this->deliveredOrder($u, 1);
        $o->update(['order_status' => 'shipped', 'delivered_at' => null]);

        $this->postJson("/api/v1/orders/{$o->order_number}/return", $this->returnBody())->assertStatus(422);
    }

    public function test_return_needs_the_uncut_confirmation(): void
    {
        $u = $this->buyer();
        $o = $this->deliveredOrder($u, 1);

        $this->postJson("/api/v1/orders/{$o->order_number}/return", $this->returnBody(['confirmUncut' => false]))->assertStatus(422);
    }

    public function test_second_open_request_for_the_same_order_is_refused(): void
    {
        $u = $this->buyer();
        $o = $this->deliveredOrder($u, 1);

        $this->postJson("/api/v1/orders/{$o->order_number}/return", $this->returnBody())->assertCreated();
        $this->postJson("/api/v1/orders/{$o->order_number}/return", $this->returnBody())->assertStatus(409);
    }

    public function test_customer_cannot_return_someone_elses_order(): void
    {
        $o = $this->deliveredOrder($this->buyer(), 1);
        Sanctum::actingAs($this->buyer());

        $this->postJson("/api/v1/orders/{$o->order_number}/return", $this->returnBody())->assertNotFound();
    }

    // ---------------- reviews ----------------

    public function test_verified_buyer_can_review_and_it_waits_for_moderation(): void
    {
        $u = $this->buyer();
        $o = $this->deliveredOrder($u, 1);
        $slug = $o->items()->first()->product_slug;

        $this->postJson('/api/v1/reviews', ['orderNo' => $o->order_number, 'productSlug' => $slug, 'rating' => 5, 'text' => 'Soft and comfortable fabric.'])
            ->assertCreated()->assertJsonPath('status', 'pending');

        $this->assertDatabaseHas('reviews', ['user_id' => $u->id, 'status' => 'pending']);
        $this->getJson('/api/v1/reviews/mine')->assertOk()->assertJsonCount(1);
    }

    public function test_review_needs_a_delivered_order(): void
    {
        $u = $this->buyer();
        $o = $this->deliveredOrder($u, 1);
        $o->update(['order_status' => 'shipped']);
        $slug = $o->items()->first()->product_slug;

        $this->postJson('/api/v1/reviews', ['orderNo' => $o->order_number, 'productSlug' => $slug, 'rating' => 4, 'text' => 'Looks good so far.'])
            ->assertStatus(422);
    }

    public function test_cannot_review_a_fabric_that_was_not_bought(): void
    {
        $u = $this->buyer();
        $o = $this->deliveredOrder($u, 1);
        $other = $this->variant($o->items()->first()->product_slug)->product->slug;

        $this->postJson('/api/v1/reviews', ['orderNo' => $o->order_number, 'productSlug' => $other, 'rating' => 5, 'text' => 'I never bought this.'])
            ->assertStatus(422);
    }

    public function test_same_fabric_cannot_be_reviewed_twice(): void
    {
        $u = $this->buyer();
        $o = $this->deliveredOrder($u, 1);
        $body = ['orderNo' => $o->order_number, 'productSlug' => $o->items()->first()->product_slug, 'rating' => 5, 'text' => 'Great fabric indeed.'];

        $this->postJson('/api/v1/reviews', $body)->assertCreated();
        $this->postJson('/api/v1/reviews', $body)->assertStatus(409);
    }

    public function test_public_reviews_show_only_approved_ones(): void
    {
        $product = Product::where('status', 'active')->firstOrFail();
        Review::create(['product_id' => $product->id, 'user_id' => $this->buyer()->id, 'rating' => 4, 'body' => 'Approved review text.', 'status' => 'approved']);
        Review::create(['product_id' => $product->id, 'user_id' => $this->buyer()->id, 'rating' => 1, 'body' => 'Still pending review.', 'status' => 'pending']);

        $this->getJson("/api/v1/products/{$product->slug}/reviews")
            ->assertOk()
            ->assertJsonPath('summary.count', 1)
            ->assertJsonPath('summary.average', 4)
            ->assertJsonCount(1, 'reviews');
    }
}