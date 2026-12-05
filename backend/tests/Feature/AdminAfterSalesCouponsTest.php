<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Color;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\ReturnRequest;
use App\Models\Review;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\DatabaseTestCase;

class AdminAfterSalesCouponsTest extends DatabaseTestCase
{
    private int $seq = 0;

    private function staff(array $perms, array $abilities = ['admin']): User
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();
        $role = Role::firstOrCreate(['name' => 'tester_' . md5(implode(',', $perms)), 'guard_name' => 'web']);
        foreach ($perms as $p) {
            $role->givePermissionTo(Permission::firstOrCreate(['name' => $p, 'guard_name' => 'web']));
        }
        $u = User::create([
            'name' => 'Test Staff', 'email' => 'staff' . uniqid() . '@test.test',
            'phone' => '03' . str_pad((string) random_int(0, 999999999), 9, '0', STR_PAD_LEFT), 'password' => 'secret123',
        ]);
        $u->assignRole($role);
        Sanctum::actingAs($u, $abilities);
        return $u;
    }

    private function customer(string $name = 'Saad Iqbal'): User
    {
        return User::create([
            'name' => $name, 'email' => 'c' . uniqid() . '@test.test',
            'phone' => '03' . str_pad((string) random_int(0, 999999999), 9, '0', STR_PAD_LEFT), 'password' => 'secret123',
        ]);
    }

    private function order(User $u, string $status = 'delivered', int $deliveredDaysAgo = 2): Order
    {
        $this->seq++;
        return Order::create([
            'order_number' => sprintf('HH-2026-%04d', $this->seq), 'user_id' => $u->id,
            'customer_name' => $u->name, 'customer_phone' => $u->phone, 'customer_email' => $u->email,
            'city' => 'Karachi', 'address_line' => 'House 1', 'subtotal' => 4850, 'delivery_fee' => 250,
            'discount_total' => 0, 'total' => 5100, 'delivery_method' => 'standard', 'payment_method' => 'cod',
            'order_status' => $status, 'payment_status' => 'unpaid', 'placed_at' => now(),
            'delivered_at' => $status === 'delivered' ? now()->subDays($deliveredDaysAgo) : null,
        ]);
    }

    /** product + variant API se banta hai; baad mein aap ko apni staff dobara login karni hogi. */
    private function variant(): ProductVariant
    {
        $cat = Category::create(['name' => 'Wash and Wear', 'slug' => 'wash-and-wear']);
        $color = Color::create(['name' => 'Black', 'hex' => '#1C1C1E']);
        $this->staff(['products.manage']);
        $this->postJson('/api/v1/admin/products', [
            'name' => 'Bristol Textured', 'categoryId' => $cat->id, 'price' => 4850,
            'variants' => [['colorId' => $color->id, 'sku' => 'BR-BLK-45']],
        ])->assertCreated();
        return ProductVariant::where('sku', 'BR-BLK-45')->firstOrFail();
    }

    private function item(Order $o, ProductVariant $v)
    {
        return $o->items()->create([
            'variant_id' => $v->id, 'product_name' => 'Bristol Textured', 'product_slug' => 'bristol-textured',
            'sku' => 'BR-BLK-45', 'color_name' => 'Black', 'color_hex' => '#1C1C1E', 'length' => 'suit',
            'quantity' => 1, 'unit_price' => 4850, 'line_total' => 4850, 'image_path' => null,
        ]);
    }

    private function ret(Order $o, string $type = 'return'): ReturnRequest
    {
        return ReturnRequest::create([
            'order_id' => $o->id, 'user_id' => $o->user_id, 'type' => $type,
            'reason' => 'Color looks different', 'details' => 'Fabric is uncut.', 'status' => 'pending',
        ]);
    }

    // ================= returns =================
    public function test_returns_need_the_permission(): void
    {
        $this->getJson('/api/v1/admin/returns')->assertUnauthorized();
        $this->staff(['returns.manage'], ['customer']);
        $this->getJson('/api/v1/admin/returns')->assertForbidden();
        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/returns')->assertForbidden();
    }

    public function test_return_list_has_the_frontend_fields_and_window_info(): void
    {
        $u = $this->customer();
        $this->ret($this->order($u, 'delivered', 2));
        $late = $this->order($this->customer('Late Buyer'), 'delivered', 10);
        $this->ret($late);
        $this->staff(['returns.manage']);

        $res = $this->getJson('/api/v1/admin/returns')->assertOk()->assertJsonPath('counts.pending', 2);
        $rows = collect($res->json('returns'));
        $a = $rows->firstWhere('customer', 'Saad Iqbal');
        $this->assertSame('HH-2026-0001', $a['orderId']);
        $this->assertSame('Fabric is uncut.', $a['customerNote']);
        $this->assertSame(2, $a['daysAfter']);
        $this->assertTrue($a['inWindow']);
        $this->assertFalse($rows->firstWhere('customer', 'Late Buyer')['inWindow']);

        $this->getJson('/api/v1/admin/returns?status=approved')->assertOk()->assertJsonCount(0, 'returns');
    }

    public function test_decide_needs_a_note_and_works_once(): void
    {
        $req = $this->ret($this->order($this->customer()));
        $staff = $this->staff(['returns.manage']);

        $this->postJson("/api/v1/admin/returns/{$req->id}/decide", ['status' => 'approved', 'note' => ''])
            ->assertStatus(422)->assertJsonValidationErrors('note');

        $this->postJson("/api/v1/admin/returns/{$req->id}/decide", ['status' => 'approved', 'note' => 'Send it back uncut.'])
            ->assertOk()->assertJsonPath('status', 'approved')->assertJsonPath('adminNote', 'Send it back uncut.');
        $this->assertDatabaseHas('return_requests', ['id' => $req->id, 'status' => 'approved', 'decided_by' => $staff->id]);
        $this->assertDatabaseHas('audit_logs', ['action' => 'return.decide', 'auditable_id' => $req->id]);

        $this->postJson("/api/v1/admin/returns/{$req->id}/decide", ['status' => 'rejected', 'note' => 'Changed my mind'])
            ->assertStatus(422);
        $this->assertSame('approved', $req->fresh()->status);
    }

    public function test_reject_and_invalid_status(): void
    {
        $req = $this->ret($this->order($this->customer()));
        $this->staff(['returns.manage']);

        $this->postJson("/api/v1/admin/returns/{$req->id}/decide", ['status' => 'completed', 'note' => 'nope nope'])
            ->assertStatus(422)->assertJsonValidationErrors('status');
        $this->postJson("/api/v1/admin/returns/{$req->id}/decide", ['status' => 'rejected', 'note' => 'Fabric was cut.'])
            ->assertOk()->assertJsonPath('status', 'rejected');

        $this->postJson("/api/v1/admin/returns/{$req->id}/complete", ['outcome' => 'refunded'])->assertStatus(422);
    }

    public function test_only_an_approved_request_can_be_completed_once(): void
    {
        $req = $this->ret($this->order($this->customer()), 'exchange');
        $this->staff(['returns.manage']);

        $this->postJson("/api/v1/admin/returns/{$req->id}/complete", ['outcome' => 'exchanged'])->assertStatus(422);

        $this->postJson("/api/v1/admin/returns/{$req->id}/decide", ['status' => 'approved', 'note' => 'Send it back.'])->assertOk();
        $this->postJson("/api/v1/admin/returns/{$req->id}/complete", ['outcome' => 'nothing'])
            ->assertStatus(422)->assertJsonValidationErrors('outcome');
        $this->postJson("/api/v1/admin/returns/{$req->id}/complete", ['outcome' => 'exchanged'])
            ->assertOk()->assertJsonPath('status', 'completed')->assertJsonPath('outcome', 'exchanged');
        $this->assertDatabaseHas('return_requests', ['id' => $req->id, 'status' => 'completed', 'resolution' => 'exchanged']);

        $this->postJson("/api/v1/admin/returns/{$req->id}/complete", ['outcome' => 'refunded'])->assertStatus(422);
    }

    // ================= reviews =================
    public function test_reviews_need_the_permission(): void
    {
        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/reviews')->assertForbidden();
    }

    public function test_review_list_marks_verified_buyers(): void
    {
        $v = $this->variant();
        $buyer = $this->customer('Saad Iqbal');
        $o = $this->order($buyer);
        $item = $this->item($o, $v);
        Review::create(['product_id' => $v->product_id, 'user_id' => $buyer->id, 'order_item_id' => $item->id, 'rating' => 5, 'body' => 'Soft and comfortable.', 'status' => 'pending']);
        $guest = $this->customer('Guest User');
        Review::create(['product_id' => $v->product_id, 'user_id' => $guest->id, 'order_item_id' => null, 'rating' => 5, 'body' => 'Best fabric ever buy now', 'status' => 'pending']);
        $this->staff(['reviews.moderate']);

        $res = $this->getJson('/api/v1/admin/reviews')->assertOk()->assertJsonPath('counts.pending', 2);
        $rows = collect($res->json('reviews'));
        $a = $rows->firstWhere('customer', 'Saad Iqbal');
        $this->assertTrue($a['verified']);
        $this->assertSame($o->order_number, $a['orderId']);
        $this->assertSame('Bristol Textured', $a['product']);
        $this->assertFalse($rows->firstWhere('customer', 'Guest User')['verified']);
        $this->assertNull($rows->firstWhere('customer', 'Guest User')['orderId']);
    }

    public function test_verified_review_can_be_approved_and_later_hidden(): void
    {
        $v = $this->variant();
        $buyer = $this->customer();
        $item = $this->item($this->order($buyer), $v);
        $rv = Review::create(['product_id' => $v->product_id, 'user_id' => $buyer->id, 'order_item_id' => $item->id, 'rating' => 4, 'body' => 'Good finish.', 'status' => 'pending']);
        $staff = $this->staff(['reviews.moderate']);

        $this->postJson("/api/v1/admin/reviews/{$rv->id}/moderate", ['status' => 'approved'])
            ->assertOk()->assertJsonPath('status', 'approved')->assertJsonPath('verified', true);
        $this->assertDatabaseHas('reviews', ['id' => $rv->id, 'status' => 'approved', 'moderated_by' => $staff->id]);
        $this->assertDatabaseHas('audit_logs', ['action' => 'review.moderate', 'auditable_id' => $rv->id]);

        $this->postJson("/api/v1/admin/reviews/{$rv->id}/moderate", ['status' => 'rejected'])
            ->assertOk()->assertJsonPath('status', 'rejected');
        $this->postJson("/api/v1/admin/reviews/{$rv->id}/moderate", ['status' => 'pending'])
            ->assertStatus(422)->assertJsonValidationErrors('status');
    }

    public function test_unverified_review_cannot_be_published_but_can_be_rejected(): void
    {
        $v = $this->variant();
        $guest = $this->customer('Guest User');
        $rv = Review::create(['product_id' => $v->product_id, 'user_id' => $guest->id, 'order_item_id' => null, 'rating' => 5, 'body' => 'Best fabric ever buy now', 'status' => 'pending']);
        $this->staff(['reviews.moderate']);

        $this->postJson("/api/v1/admin/reviews/{$rv->id}/moderate", ['status' => 'approved'])->assertStatus(422);
        $this->assertSame('pending', $rv->fresh()->status);

        $this->postJson("/api/v1/admin/reviews/{$rv->id}/moderate", ['status' => 'rejected'])->assertOk();
        $this->assertSame('rejected', $rv->fresh()->status);
    }

    public function test_review_on_an_undelivered_order_is_not_verified(): void
    {
        $v = $this->variant();
        $buyer = $this->customer();
        $item = $this->item($this->order($buyer, 'pending'), $v);
        $rv = Review::create(['product_id' => $v->product_id, 'user_id' => $buyer->id, 'order_item_id' => $item->id, 'rating' => 5, 'body' => 'Looks good so far', 'status' => 'pending']);
        $this->staff(['reviews.moderate']);

        $this->postJson("/api/v1/admin/reviews/{$rv->id}/moderate", ['status' => 'approved'])->assertStatus(422);
    }

    // ================= coupons =================
    private function newCoupon(array $over = []): array
    {
        return array_merge([
            'code' => 'welcome10', 'type' => 'percent', 'value' => 10, 'minOrder' => 3000,
            'maxDiscount' => 1000, 'limit' => 100, 'expires' => now()->addDays(30)->format('Y-m-d'),
        ], $over);
    }

    public function test_coupons_need_the_permission(): void
    {
        $this->getJson('/api/v1/admin/coupons')->assertUnauthorized();
        $this->staff(['coupons.manage'], ['customer']);
        $this->getJson('/api/v1/admin/coupons')->assertForbidden();
        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/coupons')->assertForbidden();
        $this->postJson('/api/v1/admin/coupons', $this->newCoupon())->assertForbidden();
    }

    public function test_create_stores_the_code_in_capitals(): void
    {
        $this->staff(['coupons.manage']);
        $res = $this->postJson('/api/v1/admin/coupons', $this->newCoupon())
            ->assertCreated()->assertJsonPath('code', 'WELCOME10')->assertJsonPath('type', 'percent')
            ->assertJsonPath('value', 10)->assertJsonPath('minOrder', 3000)->assertJsonPath('maxDiscount', 1000)
            ->assertJsonPath('limit', 100)->assertJsonPath('used', 0)->assertJsonPath('active', true)->assertJsonPath('expired', false);
        $this->assertSame(now()->addDays(30)->format('Y-m-d'), $res->json('expires'));

        $this->postJson('/api/v1/admin/coupons', $this->newCoupon(['code' => 'WeLcOmE10']))
            ->assertStatus(422)->assertJsonValidationErrors('code');
        $this->assertDatabaseHas('audit_logs', ['action' => 'coupon.create']);
    }

    public function test_create_validation_rules(): void
    {
        $this->staff(['coupons.manage']);

        $this->postJson('/api/v1/admin/coupons', $this->newCoupon(['code' => 'A B']))->assertStatus(422)->assertJsonValidationErrors('code');
        $this->postJson('/api/v1/admin/coupons', $this->newCoupon(['code' => 'AB']))->assertStatus(422)->assertJsonValidationErrors('code');
        $this->postJson('/api/v1/admin/coupons', $this->newCoupon(['value' => 150]))->assertStatus(422)->assertJsonValidationErrors('value');
        $this->postJson('/api/v1/admin/coupons', $this->newCoupon(['type' => 'fixed', 'value' => 0]))->assertStatus(422)->assertJsonValidationErrors('value');
        $this->postJson('/api/v1/admin/coupons', $this->newCoupon(['minOrder' => -1]))->assertStatus(422)->assertJsonValidationErrors('minOrder');
        $this->postJson('/api/v1/admin/coupons', $this->newCoupon(['expires' => now()->subDay()->format('Y-m-d')]))->assertStatus(422)->assertJsonValidationErrors('expires');
        $this->postJson('/api/v1/admin/coupons', $this->newCoupon(['type' => 'bogus']))->assertStatus(422)->assertJsonValidationErrors('type');
        $this->assertSame(0, DB::table('coupons')->count());
    }

    public function test_zero_means_no_limit_and_fixed_ignores_max_discount(): void
    {
        $this->staff(['coupons.manage']);

        $this->postJson('/api/v1/admin/coupons', $this->newCoupon(['code' => 'SAVE500', 'type' => 'fixed', 'value' => 500, 'minOrder' => 9000, 'maxDiscount' => 700, 'limit' => 0, 'expires' => null]))
            ->assertCreated()->assertJsonPath('limit', 0)->assertJsonPath('maxDiscount', 0)->assertJsonPath('expires', '');

        $row = DB::table('coupons')->where('code', 'SAVE500')->first();
        $this->assertNull($row->usage_limit);
        $this->assertNull($row->max_discount);
        $this->assertNull($row->expires_at);
    }

    public function test_list_shows_used_count_and_expired_flag(): void
    {
        $this->staff(['coupons.manage']);
        $id = $this->postJson('/api/v1/admin/coupons', $this->newCoupon())->json('id');
        $u = $this->customer();
        $o = $this->order($u);
        DB::table('coupon_usages')->insert(['coupon_id' => $id, 'order_id' => $o->id, 'user_id' => $u->id, 'discount_amount' => 100, 'created_at' => now(), 'updated_at' => now()]);
        DB::table('coupons')->insert(['code' => 'OLD2025', 'type' => 'fixed', 'value' => 100, 'min_subtotal' => 0, 'is_active' => 1, 'expires_at' => now()->subDays(5), 'created_at' => now(), 'updated_at' => now()]);

        $rows = collect($this->getJson('/api/v1/admin/coupons')->assertOk()->json('coupons'));
        $this->assertSame(1, $rows->firstWhere('code', 'WELCOME10')['used']);
        $this->assertTrue($rows->firstWhere('code', 'OLD2025')['expired']);
        $this->assertFalse($rows->firstWhere('code', 'WELCOME10')['expired']);
    }

    public function test_toggle_active(): void
    {
        $this->staff(['coupons.manage']);
        $id = $this->postJson('/api/v1/admin/coupons', $this->newCoupon())->json('id');

        $this->postJson("/api/v1/admin/coupons/$id/active", ['active' => false])->assertOk()->assertJsonPath('active', false);
        $this->assertDatabaseHas('coupons', ['id' => $id, 'is_active' => 0]);
        $this->postJson("/api/v1/admin/coupons/$id/active", ['active' => true])->assertOk()->assertJsonPath('active', true);
    }

    public function test_unused_coupon_is_deleted_but_a_used_one_is_kept(): void
    {
        $this->staff(['coupons.manage']);
        $free = $this->postJson('/api/v1/admin/coupons', $this->newCoupon(['code' => 'FREE1']))->json('id');
        $used = $this->postJson('/api/v1/admin/coupons', $this->newCoupon(['code' => 'USED1']))->json('id');
        $u = $this->customer();
        $o = $this->order($u);
        DB::table('coupon_usages')->insert(['coupon_id' => $used, 'order_id' => $o->id, 'user_id' => $u->id, 'discount_amount' => 100, 'created_at' => now(), 'updated_at' => now()]);

        $this->deleteJson("/api/v1/admin/coupons/$free")->assertOk();
        $this->assertSoftDeleted('coupons', ['id' => $free]);

        $this->deleteJson("/api/v1/admin/coupons/$used")->assertStatus(422);
        $this->assertDatabaseHas('coupons', ['id' => $used, 'deleted_at' => null]);

        // hata hua code dobara nahi banta (DB mein unique hai)
        $this->postJson('/api/v1/admin/coupons', $this->newCoupon(['code' => 'FREE1']))->assertStatus(422)->assertJsonValidationErrors('code');
    }
}