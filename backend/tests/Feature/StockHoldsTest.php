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

class StockHoldsTest extends DatabaseTestCase
{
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

    /** [variantId, warehouseId] aur 10 suits stock; inventory staff login rehta hai. */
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
        $w = Warehouse::create(['name' => 'Main Shop', 'code' => 'MAIN', 'city' => 'Karachi', 'is_active' => true]);
        $this->staff(['inventory.view', 'inventory.adjust']);
        $this->postJson('/api/v1/admin/inventory/adjust', [
            'variantId' => $vid, 'warehouseId' => $w->id, 'delta' => 10, 'reason' => 'purchase', 'note' => 'opening',
        ])->assertCreated();
        return [$vid, $w->id];
    }

    private function hold(int $v, int $w, int $qty, string $expires): void
    {
        DB::table('stock_reservations')->insert([
            'variant_id' => $v, 'warehouse_id' => $w, 'quantity' => $qty, 'token' => 'tok' . uniqid(),
            'status' => 'active', 'expires_at' => $expires, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    private function remove(int $v, int $w, int $n)
    {
        return $this->postJson('/api/v1/admin/inventory/adjust', [
            'variantId' => $v, 'warehouseId' => $w, 'delta' => -$n, 'reason' => 'damage', 'note' => 'damaged roll',
        ]);
    }

    private function qty(int $v, int $w): int
    {
        return (int) VariantStock::where('variant_id', $v)->where('warehouse_id', $w)->value('quantity_suits');
    }

    public function test_stock_held_for_checkout_cannot_be_removed(): void
    {
        [$v, $w] = $this->world();
        $this->hold($v, $w, 4, now()->addMinutes(10)->toDateTimeString());

        $this->remove($v, $w, 7)->assertStatus(422)->assertJsonValidationErrors('delta');
        $this->assertSame(10, $this->qty($v, $w));

        $this->remove($v, $w, 6)->assertCreated()->assertJsonPath('after', 4);
    }

    public function test_an_expired_hold_does_not_block_removal(): void
    {
        [$v, $w] = $this->world();
        $this->hold($v, $w, 4, now()->subMinutes(5)->toDateTimeString());

        $this->remove($v, $w, 10)->assertCreated()->assertJsonPath('after', 0);
    }
}