<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Color;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\ReturnRequest;
use App\Models\User;
use App\Models\VariantStock;
use App\Models\Warehouse;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\DatabaseTestCase;

class ReturnRestockTest extends DatabaseTestCase
{
    private int $seq = 0;

    private function staff(array $perms): User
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
        Sanctum::actingAs($u, ['admin']);
        return $u;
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

    /** Delivered order: 2 double suits (= 4 suits), jo Main Shop se bika. [request, warehouse] */
    private function approvedReturn(ProductVariant $v, Warehouse $w): ReturnRequest
    {
        $this->seq++;
        $u = User::create([
            'name' => 'Saad Iqbal', 'email' => 'c' . uniqid() . '@test.test',
            'phone' => '03' . str_pad((string) random_int(0, 999999999), 9, '0', STR_PAD_LEFT), 'password' => 'secret123',
        ]);
        $o = Order::create([
            'order_number' => sprintf('HH-2026-%04d', $this->seq), 'user_id' => $u->id,
            'customer_name' => $u->name, 'customer_phone' => $u->phone, 'customer_email' => $u->email,
            'city' => 'Karachi', 'address_line' => 'House 1', 'subtotal' => 19400, 'delivery_fee' => 0,
            'discount_total' => 0, 'total' => 19400, 'delivery_method' => 'standard', 'payment_method' => 'cod',
            'order_status' => 'delivered', 'payment_status' => 'unpaid', 'placed_at' => now(), 'delivered_at' => now()->subDays(2),
        ]);
        $item = $o->items()->create([
            'variant_id' => $v->id, 'product_name' => 'Bristol Textured', 'product_slug' => 'bristol-textured',
            'sku' => 'BR-BLK-45', 'color_name' => 'Black', 'color_hex' => '#1C1C1E', 'length' => 'double',
            'quantity' => 2, 'unit_price' => 9700, 'line_total' => 19400, 'image_path' => null,
        ]);
        DB::table('stock_movements')->insert([
            'variant_id' => $v->id, 'warehouse_id' => $w->id, 'type' => 'sale', 'quantity_change' => -4, 'quantity_after' => 6,
            'reason' => 'Order ' . $o->order_number, 'reference_type' => 'order', 'reference_id' => $o->id,
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $req = ReturnRequest::create([
            'order_id' => $o->id, 'user_id' => $u->id, 'type' => 'return', 'reason' => 'Color looks different',
            'details' => 'Fabric is uncut.', 'status' => 'pending',
        ]);
        $req->items()->create(['order_item_id' => $item->id, 'quantity' => 2]);
        $this->staff(['returns.manage']);
        $this->postJson("/api/v1/admin/returns/{$req->id}/decide", ['status' => 'approved', 'note' => 'Send it back.'])->assertOk();
        return $req;
    }

    private function shop(ProductVariant $v): Warehouse
    {
        $w = Warehouse::create(['name' => 'Main Shop', 'code' => 'MAIN', 'city' => 'Karachi', 'is_active' => true]);
        VariantStock::create(['variant_id' => $v->id, 'warehouse_id' => $w->id, 'quantity_suits' => 6, 'low_stock_threshold' => 5]);
        return $w;
    }

    private function qty(int $v, int $w): int
    {
        return (int) VariantStock::where('variant_id', $v)->where('warehouse_id', $w)->value('quantity_suits');
    }

    public function test_restock_puts_the_fabric_back_in_the_same_warehouse(): void
    {
        $v = $this->variant();
        $w = $this->shop($v);
        $req = $this->approvedReturn($v, $w);

        $this->postJson("/api/v1/admin/returns/{$req->id}/complete", ['outcome' => 'refunded', 'restock' => true])
            ->assertOk()->assertJsonPath('status', 'completed')->assertJsonPath('restocked', true);

        $this->assertSame(10, $this->qty($v->id, $w->id));
        $this->assertDatabaseHas('stock_movements', [
            'variant_id' => $v->id, 'warehouse_id' => $w->id, 'type' => 'return',
            'quantity_change' => 4, 'quantity_after' => 10, 'reference_type' => 'return', 'reference_id' => $req->id,
        ]);
    }

    public function test_without_restock_the_stock_is_unchanged(): void
    {
        $v = $this->variant();
        $w = $this->shop($v);
        $req = $this->approvedReturn($v, $w);

        $this->postJson("/api/v1/admin/returns/{$req->id}/complete", ['outcome' => 'refunded'])
            ->assertOk()->assertJsonPath('restocked', false);

        $this->assertSame(6, $this->qty($v->id, $w->id));
        $this->assertDatabaseMissing('stock_movements', ['reference_type' => 'return']);
    }

    public function test_restock_flag_must_be_a_boolean(): void
    {
        $v = $this->variant();
        $w = $this->shop($v);
        $req = $this->approvedReturn($v, $w);

        $this->postJson("/api/v1/admin/returns/{$req->id}/complete", ['outcome' => 'refunded', 'restock' => 'maybe'])
            ->assertStatus(422)->assertJsonValidationErrors('restock');
        $this->assertSame('approved', $req->fresh()->status);
    }
}