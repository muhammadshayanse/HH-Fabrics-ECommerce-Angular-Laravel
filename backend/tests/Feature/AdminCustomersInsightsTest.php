<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Color;
use App\Models\ContactMessage;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ReturnRequest;
use App\Models\User;
use App\Models\WholesaleInquiry;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\DatabaseTestCase;

class AdminCustomersInsightsTest extends DatabaseTestCase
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

    private function order(?User $u, string $status = 'delivered', int $total = 4850, int $daysAgo = 0, string $method = 'cod', string $city = 'Karachi'): Order
    {
        $this->seq++;
        return Order::create([
            'order_number' => sprintf('HH-2026-%04d', $this->seq), 'user_id' => $u?->id,
            'customer_name' => $u?->name ?? 'Guest', 'customer_phone' => $u?->phone ?? '03000000000', 'customer_email' => $u?->email,
            'city' => $city, 'address_line' => 'House 1', 'subtotal' => $total, 'delivery_fee' => 0,
            'discount_total' => 0, 'total' => $total, 'delivery_method' => 'standard', 'payment_method' => $method,
            'order_status' => $status, 'payment_status' => 'unpaid', 'placed_at' => now()->subDays($daysAgo),
        ]);
    }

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

    private function item(Order $o, ProductVariant $v, string $length = 'suit', int $price = 4850): void
    {
        $o->items()->create([
            'variant_id' => $v->id, 'product_name' => 'Bristol Textured', 'product_slug' => Product::find($v->product_id)->slug,
            'sku' => 'BR-BLK-45', 'color_name' => 'Black', 'color_hex' => '#1C1C1E', 'length' => $length,
            'quantity' => 1, 'unit_price' => $price, 'line_total' => $price, 'image_path' => null,
        ]);
    }

    // ================= customers =================
    public function test_customers_need_the_permissions(): void
    {
        $this->getJson('/api/v1/admin/customers')->assertUnauthorized();
        $this->staff(['customers.view'], ['customer']);
        $this->getJson('/api/v1/admin/customers')->assertForbidden();
        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/customers')->assertForbidden();

        $c = $this->customer();
        $this->staff(['customers.view']);
        $this->getJson('/api/v1/admin/customers')->assertOk();
        $this->postJson("/api/v1/admin/customers/{$c->id}/block", ['blocked' => true])->assertForbidden();
    }

    public function test_list_counts_orders_and_spend_and_hides_staff(): void
    {
        $a = $this->customer('Saad Iqbal');
        $this->order($a, 'delivered', 4850, 0, 'cod', 'Lahore');
        $this->order($a, 'cancelled', 9700, 0, 'cod', 'Lahore');
        $guest = $this->order($a, 'delivered', 5100, 0, 'cod', 'Karachi');
        $guest->update(['user_id' => null, 'customer_phone' => $a->phone]);
        $this->staff(['customers.view']);

        $res = $this->getJson('/api/v1/admin/customers')->assertOk()->assertJsonPath('counts.total', 1)->assertJsonPath('counts.blocked', 0);
        $rows = collect($res->json('customers'));
        $this->assertNotContains('Test Staff', $rows->pluck('name')->all());

        $row = $rows->firstWhere('name', 'Saad Iqbal');
        $this->assertSame(3, $row['orders']);
        $this->assertSame(9950, $row['spent']);
        $this->assertSame('Karachi', $row['city']);
        $this->assertFalse($row['blocked']);
        $this->assertSame($a->email, $row['email']);
    }

    public function test_search_by_name_and_phone(): void
    {
        $a = $this->customer('Saad Iqbal');
        $this->customer('Bilal Khan');
        $this->staff(['customers.view']);

        $this->getJson('/api/v1/admin/customers?search=saad')->assertOk()->assertJsonCount(1, 'customers');
        $dashed = substr($a->phone, 0, 4) . '-' . substr($a->phone, 4);
        $this->getJson('/api/v1/admin/customers?search=' . $dashed)->assertOk()->assertJsonCount(1, 'customers');
        $this->getJson('/api/v1/admin/customers?search=zzzz')->assertOk()->assertJsonCount(0, 'customers');
    }

    public function test_show_lists_orders_newest_first_and_hides_staff_ids(): void
    {
        $a = $this->customer();
        $o1 = $this->order($a, 'delivered', 4850);
        $o2 = $this->order($a, 'pending', 9700);
        $s = $this->staff(['customers.view']);

        $res = $this->getJson("/api/v1/admin/customers/{$a->id}")->assertOk()->assertJsonCount(2, 'orderList');
        $this->assertSame($o2->order_number, $res->json('orderList.0.id'));
        $this->assertSame('placed', $res->json('orderList.0.status'));
        $this->assertSame('delivered', $res->json('orderList.1.status'));

        $this->getJson("/api/v1/admin/customers/{$s->id}")->assertNotFound();
    }

    public function test_block_revokes_tokens_stops_login_and_can_be_undone(): void
    {
        $a = $this->customer();
        $a->createToken('web', ['customer']);
        $this->staff(['customers.view', 'customers.manage']);

        $this->postJson("/api/v1/admin/customers/{$a->id}/block", ['blocked' => true])
            ->assertOk()->assertJsonPath('blocked', true);
        $this->assertSame(0, $a->tokens()->count());
        $this->assertDatabaseHas('audit_logs', ['action' => 'customer.block', 'auditable_id' => $a->id]);
        $this->postJson('/api/v1/login', ['identifier' => $a->email, 'password' => 'secret123'])->assertStatus(401);

        $this->getJson('/api/v1/admin/customers?status=blocked')->assertOk()->assertJsonCount(1, 'customers');
        $this->getJson('/api/v1/admin/customers?status=active')->assertOk()->assertJsonCount(0, 'customers');

        $this->postJson("/api/v1/admin/customers/{$a->id}/block", ['blocked' => false])->assertOk()->assertJsonPath('blocked', false);
        $this->postJson('/api/v1/login', ['identifier' => $a->email, 'password' => 'secret123'])->assertOk();
    }

    public function test_a_staff_member_cannot_be_blocked_as_a_customer(): void
    {
        $s = $this->staff(['customers.view', 'customers.manage']);
        $this->postJson("/api/v1/admin/customers/{$s->id}/block", ['blocked' => true])->assertNotFound();
        $this->assertTrue((bool) $s->fresh()->is_active);
    }

    // ================= dashboard =================
    public function test_dashboard_needs_the_permission(): void
    {
        $this->getJson('/api/v1/admin/dashboard')->assertUnauthorized();
        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/dashboard')->assertForbidden();
    }

    public function test_dashboard_numbers(): void
    {
        $u = $this->customer();
        $pending = $this->order($u, 'pending', 4850, 0, 'ibft');
        $this->order($u, 'shipped', 9700);
        $latest = $this->order($u, 'cancelled', 5100);
        DB::table('payments')->insert(['order_id' => $pending->id, 'method' => 'ibft', 'amount' => 4850, 'status' => 'awaiting_verification', 'created_at' => now(), 'updated_at' => now()]);
        ReturnRequest::create(['order_id' => $pending->id, 'user_id' => $u->id, 'type' => 'return', 'reason' => 'Color differs', 'status' => 'pending']);
        ContactMessage::create(['name' => 'Rizwan', 'message' => 'Hello there']);
        WholesaleInquiry::create(['business_name' => 'Noor Cloth', 'contact_name' => 'Imran', 'phone' => '03001234567', 'city' => 'Hyderabad']);
        $this->staff(['dashboard.view']);

        $res = $this->getJson('/api/v1/admin/dashboard')->assertOk()
            ->assertJsonPath('totalOrders', 3)->assertJsonPath('openOrders', 1)->assertJsonPath('sales', 14550)
            ->assertJsonPath('paymentsToVerify', 1)->assertJsonPath('needsAttention.0.orderNo', $pending->order_number)
            ->assertJsonPath('recentOrders.0.id', $latest->order_number)->assertJsonPath('recentOrders.0.status', 'cancelled')
            ->assertJsonPath('badges.returns', 1)->assertJsonPath('badges.messages', 1)->assertJsonPath('badges.leads', 1)
            ->assertJsonPath('badges.reviews', 0);

        $by = collect($res->json('byStatus'))->pluck('count', 'status');
        $this->assertSame(1, $by['placed']);
        $this->assertSame(1, $by['shipped']);
        $this->assertSame(1, $by['cancelled']);
        $this->assertSame(0, $by['delivered']);
    }

    // ================= reports =================
    public function test_reports_need_the_permission_and_a_valid_period(): void
    {
        $this->getJson('/api/v1/admin/reports')->assertUnauthorized();
        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/reports')->assertForbidden();
        $this->staff(['reports.view']);
        $this->getJson('/api/v1/admin/reports?period=year')->assertStatus(422)->assertJsonValidationErrors('period');
    }

    private function reportData(): User
    {
        $v = $this->variant();
        $u = $this->customer();
        $a = $this->order($u, 'delivered', 4850, 0, 'cod');
        $b = $this->order($u, 'delivered', 9700, 0, 'easypaisa');
        $this->order($u, 'cancelled', 5100, 0, 'cod');
        $old = $this->order($u, 'delivered', 4850, 20, 'cod');
        $this->item($a, $v);
        $this->item($b, $v, 'double', 9700);
        $this->item($old, $v);
        return $u;
    }

    public function test_seven_day_report(): void
    {
        $u = $this->reportData();
        ReturnRequest::create(['order_id' => Order::first()->id, 'user_id' => $u->id, 'type' => 'return', 'reason' => 'Color differs', 'status' => 'pending']);
        $this->staff(['reports.view']);

        $res = $this->getJson('/api/v1/admin/reports?period=7d')->assertOk()
            ->assertJsonPath('revenue', 14550)->assertJsonPath('orders', 2)->assertJsonPath('suits', 3)
            ->assertJsonPath('avgOrder', 7275)->assertJsonPath('unit', 'day')
            ->assertJsonPath('codShare', 50)->assertJsonPath('returnRate', 50)
            ->assertJsonCount(7, 'series')->assertJsonPath('series.6.value', 14550)
            ->assertJsonPath('lines.0.name', 'Bristol Textured')->assertJsonPath('lines.0.suits', 3)
            ->assertJsonPath('lines.0.revenue', 14550)->assertJsonPath('lines.0.share', 100)
            ->assertJsonPath('lines.0.category', 'Wash and Wear');

        $this->assertSame(14550, collect($res->json('series'))->sum('value'));

        $methods = collect($res->json('methods'))->keyBy('key');
        $this->assertSame(1, $methods['cod']['orders']);
        $this->assertSame(1, $methods['easypaisa']['orders']);
        $this->assertSame(0, $methods['jazzcash']['orders']);

        $statuses = collect($res->json('statuses'))->keyBy('key');
        $this->assertSame(2, $statuses['delivered']['orders']);
        $this->assertSame(1, $statuses['cancelled']['orders']);
        $this->assertEquals(66.7, $statuses['delivered']['share']);
    }

    public function test_thirty_day_and_quarter_reports_include_older_orders(): void
    {
        $this->reportData();
        $this->staff(['reports.view']);

        $r30 = $this->getJson('/api/v1/admin/reports')->assertOk()
            ->assertJsonPath('period', '30d')->assertJsonPath('revenue', 19400)->assertJsonPath('orders', 3)->assertJsonCount(30, 'series');
        $this->assertSame(19400, collect($r30->json('series'))->sum('value'));

        $rq = $this->getJson('/api/v1/admin/reports?period=quarter')->assertOk()
            ->assertJsonPath('unit', 'week')->assertJsonPath('revenue', 19400)->assertJsonCount(13, 'series');
        $this->assertSame(19400, collect($rq->json('series'))->sum('value'));
    }

    public function test_empty_report_has_zeros_not_errors(): void
    {
        $this->staff(['reports.view']);
        $this->getJson('/api/v1/admin/reports?period=7d')->assertOk()
            ->assertJsonPath('revenue', 0)->assertJsonPath('orders', 0)->assertJsonPath('avgOrder', 0)
            ->assertJsonPath('codShare', 0)->assertJsonPath('returnRate', 0)
            ->assertJsonCount(7, 'series')->assertJsonCount(0, 'lines')->assertJsonCount(4, 'methods')->assertJsonCount(6, 'statuses');
    }
}