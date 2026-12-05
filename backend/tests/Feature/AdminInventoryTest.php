<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Color;
use App\Models\ProductVariant;
use App\Models\User;
use App\Models\VariantStock;
use App\Models\Warehouse;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\DatabaseTestCase;

class AdminInventoryTest extends DatabaseTestCase
{
    private function staff(array $perms, array $abilities = ['admin'], bool $active = true): User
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
        if (! $active) $u->forceFill(['is_active' => false])->save();
        $u->assignRole($role);
        Sanctum::actingAs($u, $abilities);
        return $u;
    }

    /** [variantId, mainWarehouseId, godownWarehouseId]; aakhir mein inventory staff login rehta hai. */
    private function world(): array
    {
        $cat = Category::create(['name' => 'Wash and Wear', 'slug' => 'wash-and-wear']);
        $color = Color::create(['name' => 'Black', 'hex' => '#1C1C1E']);
        $this->staff(['products.manage']);
        $this->postJson('/api/v1/admin/products', [
            'name' => 'Bristol Textured', 'categoryId' => $cat->id, 'price' => 4850,
            'variants' => [['colorId' => $color->id, 'sku' => 'BR-BLK-45']],
        ])->assertCreated();
        $vid = (int) ProductVariant::where('sku', 'BR-BLK-45')->value('id');
        $w1 = Warehouse::create(['name' => 'Main Shop', 'code' => 'MAIN', 'city' => 'Karachi', 'is_active' => true]);
        $w2 = Warehouse::create(['name' => 'Godown', 'code' => 'GODOWN', 'city' => 'Karachi', 'is_active' => true]);
        $this->staff(['inventory.view', 'inventory.adjust']);
        return [$vid, $w1->id, $w2->id];
    }

    private function add(int $v, int $w, int $n, string $reason = 'purchase', string $note = 'test note')
    {
        return $this->postJson('/api/v1/admin/inventory/adjust', [
            'variantId' => $v, 'warehouseId' => $w, 'delta' => $n, 'reason' => $reason, 'note' => $note,
        ]);
    }

    private function qty(int $v, int $w): int
    {
        return (int) VariantStock::where('variant_id', $v)->where('warehouse_id', $w)->value('quantity_suits');
    }

    public function test_guest_customer_token_and_missing_permissions_are_refused(): void
    {
        $this->getJson('/api/v1/admin/inventory')->assertUnauthorized();

        $this->staff(['inventory.view'], ['customer']);
        $this->getJson('/api/v1/admin/inventory')->assertForbidden();

        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/inventory')->assertForbidden();

        [$v, $w1] = $this->world();
        $this->staff(['inventory.view']);
        $this->getJson('/api/v1/admin/inventory')->assertOk();
        $this->add($v, $w1, 5)->assertForbidden();
        $this->postJson('/api/v1/admin/warehouses', ['name' => 'Nope'])->assertForbidden();
    }

    public function test_inactive_staff_token_is_refused(): void
    {
        $this->staff(['inventory.view'], ['admin'], false);
        $this->getJson('/api/v1/admin/inventory')->assertForbidden();
    }

    public function test_adding_stock_updates_row_ledger_and_audit(): void
    {
        [$v, $w1] = $this->world();

        $this->add($v, $w1, 10)->assertCreated()->assertJsonPath('after', 10)->assertJsonPath('stock', 10);

        $this->assertSame(10, $this->qty($v, $w1));
        $this->assertDatabaseHas('stock_movements', [
            'variant_id' => $v, 'warehouse_id' => $w1, 'type' => 'purchase', 'quantity_change' => 10, 'quantity_after' => 10,
        ]);
        $this->assertDatabaseHas('audit_logs', ['action' => 'stock.adjust', 'auditable_id' => $v]);
    }

    public function test_removing_more_than_available_is_refused(): void
    {
        [$v, $w1] = $this->world();
        $this->add($v, $w1, 4)->assertCreated();

        $this->add($v, $w1, -5, 'damage')->assertStatus(422)->assertJsonValidationErrors('delta');

        $this->assertSame(4, $this->qty($v, $w1));
        $this->assertSame(1, DB::table('stock_movements')->where('variant_id', $v)->count());

        $this->add($v, $w1, -4, 'damage')->assertCreated()->assertJsonPath('after', 0);
    }

    public function test_reason_direction_and_note_rules(): void
    {
        [$v, $w1] = $this->world();

        $this->add($v, $w1, 5, 'damage')->assertStatus(422)->assertJsonValidationErrors('reason');
        $this->add($v, $w1, -5, 'purchase')->assertStatus(422)->assertJsonValidationErrors('reason');
        $this->add($v, $w1, 5, 'adjustment', '')->assertStatus(422)->assertJsonValidationErrors('note');
        $this->add($v, $w1, 0)->assertStatus(422)->assertJsonValidationErrors('delta');
        $this->add($v, $w1, 5, 'purchase', '')->assertCreated();
    }

    public function test_inactive_warehouse_cannot_receive_stock(): void
    {
        [$v, , $w2] = $this->world();
        Warehouse::whereKey($w2)->update(['is_active' => false]);

        $this->add($v, $w2, 5)->assertStatus(422)->assertJsonValidationErrors('warehouseId');
    }

    public function test_transfer_moves_stock_and_writes_two_ledger_rows(): void
    {
        [$v, $w1, $w2] = $this->world();
        $this->add($v, $w1, 10)->assertCreated();

        $this->postJson('/api/v1/admin/inventory/transfer', [
            'variantId' => $v, 'fromWarehouseId' => $w1, 'toWarehouseId' => $w2, 'quantity' => 4,
        ])->assertOk()->assertJsonPath('stock', 10);

        $this->assertSame(6, $this->qty($v, $w1));
        $this->assertSame(4, $this->qty($v, $w2));
        $this->assertDatabaseHas('stock_movements', ['variant_id' => $v, 'warehouse_id' => $w1, 'type' => 'transfer_out', 'quantity_change' => -4, 'quantity_after' => 6]);
        $this->assertDatabaseHas('stock_movements', ['variant_id' => $v, 'warehouse_id' => $w2, 'type' => 'transfer_in', 'quantity_change' => 4, 'quantity_after' => 4]);
    }

    public function test_transfer_rules(): void
    {
        [$v, $w1, $w2] = $this->world();
        $this->add($v, $w1, 3)->assertCreated();

        $this->postJson('/api/v1/admin/inventory/transfer', [
            'variantId' => $v, 'fromWarehouseId' => $w1, 'toWarehouseId' => $w2, 'quantity' => 50,
        ])->assertStatus(422)->assertJsonValidationErrors('quantity');

        $this->postJson('/api/v1/admin/inventory/transfer', [
            'variantId' => $v, 'fromWarehouseId' => $w1, 'toWarehouseId' => $w1, 'quantity' => 1,
        ])->assertStatus(422)->assertJsonValidationErrors('toWarehouseId');

        $this->assertSame(3, $this->qty($v, $w1));
        $this->assertSame(0, $this->qty($v, $w2));
    }

    public function test_stock_list_shows_each_warehouse_and_low_status(): void
    {
        [$v, $w1, $w2] = $this->world();
        $this->add($v, $w1, 3)->assertCreated();
        $this->add($v, $w2, 2)->assertCreated();

        $this->getJson('/api/v1/admin/inventory')->assertOk()
            ->assertJsonPath('rows.0.stock', 5)
            ->assertJsonPath('rows.0.status', 'low')
            ->assertJsonPath('rows.0.byWarehouse.' . $w1, 3)
            ->assertJsonPath('rows.0.byWarehouse.' . $w2, 2);

        $this->getJson('/api/v1/admin/inventory/low-stock')->assertOk()->assertJsonCount(1, 'rows');

        $this->add($v, $w1, 50)->assertCreated();
        $this->getJson('/api/v1/admin/inventory/low-stock')->assertOk()->assertJsonCount(0, 'rows');
    }

    public function test_movements_list_is_newest_first_and_maps_opening(): void
    {
        [$v, $w1] = $this->world();
        DB::table('stock_movements')->insert([
            'variant_id' => $v, 'warehouse_id' => $w1, 'type' => 'receipt', 'quantity_change' => 7, 'quantity_after' => 7,
            'reason' => 'Opening stock (seed)', 'created_at' => now(), 'updated_at' => now(),
        ]);
        $this->add($v, $w1, 10)->assertCreated();

        $this->getJson('/api/v1/admin/inventory/movements?variantId=' . $v)->assertOk()
            ->assertJsonCount(2, 'movements')
            ->assertJsonPath('movements.0.reason', 'purchase')
            ->assertJsonPath('movements.0.by', 'Test Staff')
            ->assertJsonPath('movements.1.reason', 'opening')
            ->assertJsonPath('movements.1.delta', 7);

        $this->getJson('/api/v1/admin/inventory/movements?reason=opening')->assertOk()->assertJsonCount(1, 'movements');
    }

    public function test_warehouse_create_list_and_deactivate_rules(): void
    {
        [$v, $w1, $w2] = $this->world();
        $this->add($v, $w1, 10)->assertCreated();

        $new = $this->postJson('/api/v1/admin/warehouses', ['name' => 'Lahore Depot', 'city' => 'Lahore'])
            ->assertCreated()->assertJsonPath('active', true)->json();
        $this->assertNotEmpty($new['code']);
        $this->postJson('/api/v1/admin/warehouses', ['name' => 'Lahore Depot'])->assertStatus(422)->assertJsonValidationErrors('name');

        $list = collect($this->getJson('/api/v1/admin/warehouses')->assertOk()->json('warehouses'));
        $this->assertSame(10, $list->firstWhere('id', $w1)['stock']);

        // stock wala warehouse band nahi hota
        $this->postJson("/api/v1/admin/warehouses/$w1/active", ['active' => false])->assertStatus(422)->assertJsonValidationErrors('active');

        // khali warehouses band ho jate hain
        $this->postJson("/api/v1/admin/warehouses/$w2/active", ['active' => false])->assertOk()->assertJsonPath('active', false);
        $this->postJson('/api/v1/admin/warehouses/' . $new['id'] . '/active', ['active' => false])->assertOk();

        // sirf w1 active hai: khali kar ke bhi aakhri warehouse band nahi hoga
        $this->add($v, $w1, -10, 'damage')->assertCreated();
        $this->postJson("/api/v1/admin/warehouses/$w1/active", ['active' => false])->assertStatus(422)->assertJsonValidationErrors('active');

        $this->postJson("/api/v1/admin/warehouses/$w2/active", ['active' => true])->assertOk()->assertJsonPath('active', true);
    }
}