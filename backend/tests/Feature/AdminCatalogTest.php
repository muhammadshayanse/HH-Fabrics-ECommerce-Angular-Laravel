<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Color;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class AdminCatalogTest extends TestCase
{
    use RefreshDatabase;

    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

    private function staff(array $perms = ['products.manage', 'categories.manage'], array $abilities = ['admin']): User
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

    private function basics(): array
    {
        return [
            Category::create(['name' => 'Wash and Wear', 'slug' => 'wash-and-wear']),
            Color::create(['name' => 'Black', 'hex' => '#1C1C1E']),
            Color::create(['name' => 'Navy', 'hex' => '#1F2D4A']),
        ];
    }

    private function product(Category $cat, Color $color, string $name = 'Bristol Textured', string $sku = 'BR-BLK-45'): array
    {
        return $this->postJson('/api/v1/admin/products', [
            'name' => $name, 'categoryId' => $cat->id, 'price' => 4850,
            'variants' => [['colorId' => $color->id, 'sku' => $sku]],
        ])->assertCreated()->json();
    }

    private function png(string $name = 'a.png'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, base64_decode(self::PNG));
    }

    public function test_guest_customer_token_and_missing_permission_are_refused(): void
    {
        $this->getJson('/api/v1/admin/products')->assertUnauthorized();

        $this->staff(['products.manage'], ['customer']);
        $this->getJson('/api/v1/admin/products')->assertForbidden();

        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/products')->assertForbidden();
        $this->postJson('/api/v1/admin/colors', ['name' => 'Red', 'hex' => '#FF0000'])->assertForbidden();
    }

    public function test_manager_creates_product_with_variants(): void
    {
        $this->staff();
        [$cat, $black, $navy] = $this->basics();

        $this->postJson('/api/v1/admin/products', [
            'name' => 'Bristol Textured', 'categoryId' => $cat->id, 'price' => 4850,
            'variants' => [['colorId' => $black->id, 'sku' => 'BR-BLK-45'], ['colorId' => $navy->id, 'sku' => 'BR-NVY-45', 'price' => 4900]],
        ])->assertCreated()
          ->assertJsonPath('slug', 'bristol-textured')
          ->assertJsonPath('status', 'draft')
          ->assertJsonPath('composition', 'To be confirmed')
          ->assertJsonCount(2, 'variants')
          ->assertJsonPath('variants.0.price', 4850)
          ->assertJsonPath('variants.1.price', 4900);

        $this->assertDatabaseHas('audit_logs', ['action' => 'product.create']);

        // Same naam dobara: slug alag
        $this->postJson('/api/v1/admin/products', ['name' => 'Bristol Textured', 'categoryId' => $cat->id, 'price' => 4850])
            ->assertCreated()->assertJsonPath('slug', 'bristol-textured-2');

        $this->getJson('/api/v1/admin/products?search=BR-NVY')->assertOk()->assertJsonPath('total', 1);
    }

    public function test_publish_needs_a_color_and_update_works(): void
    {
        $this->staff();
        [$cat, $black] = $this->basics();

        $empty = $this->postJson('/api/v1/admin/products', ['name' => 'Empty', 'categoryId' => $cat->id, 'price' => 4850])->assertCreated()->json();
        $this->postJson("/api/v1/admin/products/{$empty['id']}/status", ['status' => 'active'])->assertStatus(422)->assertJsonValidationErrors('status');

        $p = $this->product($cat, $black);
        $this->postJson("/api/v1/admin/products/{$p['id']}/status", ['status' => 'active'])->assertOk()->assertJsonPath('status', 'active');

        $this->putJson("/api/v1/admin/products/{$p['id']}", [
            'name' => 'Bristol Textured New', 'categoryId' => $cat->id, 'price' => 5000, 'composition' => 'Polyester viscose',
        ])->assertOk()->assertJsonPath('price', 5000)->assertJsonPath('composition', 'Polyester viscose')->assertJsonPath('slug', 'bristol-textured');

        $this->assertDatabaseHas('audit_logs', ['action' => 'product.update']);
    }

    public function test_sku_and_color_must_be_unique(): void
    {
        $this->staff();
        [$cat, $black, $navy] = $this->basics();
        $p = $this->product($cat, $black);

        $this->postJson('/api/v1/admin/products', [
            'name' => 'Other', 'categoryId' => $cat->id, 'price' => 4850, 'variants' => [['colorId' => $black->id, 'sku' => 'BR-BLK-45']],
        ])->assertStatus(422)->assertJsonValidationErrors('variants.0.sku');

        $this->postJson("/api/v1/admin/products/{$p['id']}/variants", ['colorId' => $black->id, 'sku' => 'NEW-SKU'])
            ->assertStatus(422)->assertJsonValidationErrors('colorId');
        $this->postJson("/api/v1/admin/products/{$p['id']}/variants", ['colorId' => $navy->id, 'sku' => 'br-blk-45'])
            ->assertStatus(422)->assertJsonValidationErrors('sku');

        $this->postJson("/api/v1/admin/products/{$p['id']}/variants", ['colorId' => $navy->id, 'sku' => 'BR-NVY-45'])
            ->assertCreated()->assertJsonCount(2, 'variants');
    }

    public function test_variant_update_and_delete(): void
    {
        $this->staff();
        [$cat, $black, $navy] = $this->basics();
        $p = $this->product($cat, $black);
        $vid = $p['variants'][0]['id'];

        $this->putJson("/api/v1/admin/variants/{$vid}", ['price' => 4999, 'active' => false])->assertOk()
            ->assertJsonPath('variants.0.price', 4999)->assertJsonPath('variants.0.active', false);

        $this->deleteJson("/api/v1/admin/variants/{$vid}")->assertOk()->assertJsonCount(0, 'variants');
        $this->assertDatabaseMissing('product_variants', ['id' => $vid]);
    }

    public function test_images_upload_limit_delete_and_reorder(): void
    {
        Storage::fake('public');
        $this->staff();
        [$cat, $black] = $this->basics();
        $p = $this->product($cat, $black);
        $vid = $p['variants'][0]['id'];
        $h = ['Accept' => 'application/json'];

        $res = $this->post("/api/v1/admin/variants/{$vid}/images", ['images' => [$this->png('a.png'), $this->png('b.png'), $this->png('c.png')]], $h)
            ->assertCreated()->assertJsonCount(3, 'variants.0.images');
        $imgs = $res->json('variants.0.images');
        $this->assertCount(3, $imgs);
        foreach (Storage::disk('public')->allFiles('products') as $f) Storage::disk('public')->assertExists($f);

        // 4 se zyada nahi
        $this->post("/api/v1/admin/variants/{$vid}/images", ['images' => [$this->png('d.png'), $this->png('e.png')]], $h)->assertStatus(422);
        // image nahi to nahi
        $this->post("/api/v1/admin/variants/{$vid}/images", ['images' => [UploadedFile::fake()->create('x.pdf', 10, 'application/pdf')]], $h)->assertStatus(422);

        // Reorder: aakhri photo main
        $ids = array_reverse(array_column($imgs, 'id'));
        $this->postJson("/api/v1/admin/variants/{$vid}/images/order", ['ids' => $ids])->assertOk()
            ->assertJsonPath('variants.0.images.0.id', $ids[0]);
        $this->postJson("/api/v1/admin/variants/{$vid}/images/order", ['ids' => [$ids[0]]])->assertStatus(422);

        // Delete: file bhi jati hai, baqi renumber
        $this->deleteJson("/api/v1/admin/images/{$ids[0]}")->assertOk()->assertJsonCount(2, 'variants.0.images');
        $this->assertDatabaseMissing('product_images', ['id' => $ids[0]]);
        $this->assertSame([0, 1], DB::table('product_images')->where('variant_id', $vid)->orderBy('sort_order')->pluck('sort_order')->map(fn ($x) => (int) $x)->all());
    }

    public function test_product_with_orders_cannot_be_deleted(): void
    {
        $this->staff();
        [$cat, $black, $navy] = $this->basics();
        $p = $this->product($cat, $black);
        $vid = $p['variants'][0]['id'];

        $oid = DB::table('orders')->insertGetId([
            'order_number' => 'HH-2026-9001', 'customer_name' => 'A', 'customer_phone' => '03001234567', 'city' => 'Karachi',
            'address_line' => 'x', 'subtotal' => 4850, 'total' => 4850, 'payment_method' => 'cod', 'created_at' => now(), 'updated_at' => now(),
        ]);
        DB::table('order_items')->insert([
            'order_id' => $oid, 'variant_id' => $vid, 'product_name' => 'Bristol', 'product_slug' => 'bristol', 'sku' => 'BR-BLK-45',
            'color_name' => 'Black', 'color_hex' => '#000000', 'quantity' => 1, 'unit_price' => 4850, 'line_total' => 4850,
            'created_at' => now(), 'updated_at' => now(),
        ]);

        $this->deleteJson("/api/v1/admin/products/{$p['id']}")->assertStatus(422);
        $this->deleteJson("/api/v1/admin/variants/{$vid}")->assertStatus(422);
        $this->assertDatabaseHas('products', ['id' => $p['id'], 'deleted_at' => null]);

        $free = $this->postJson('/api/v1/admin/products', ['name' => 'Free', 'categoryId' => $cat->id, 'price' => 4850])->assertCreated()->json();
        $this->deleteJson("/api/v1/admin/products/{$free['id']}")->assertOk();
        $this->assertSoftDeleted('products', ['id' => $free['id']]);
    }

    public function test_categories_subcategories_and_colors(): void
    {
        $this->staff();
        [$cat, $black] = $this->basics();

        $c = $this->postJson('/api/v1/admin/categories', ['name' => 'Cotton'])->assertCreated()->assertJsonPath('slug', 'cotton')->json();
        $this->postJson('/api/v1/admin/categories', ['name' => 'cotton'])->assertStatus(422);
        $this->putJson("/api/v1/admin/categories/{$c['id']}", ['active' => false])->assertOk()->assertJsonPath('active', false);

        $s = $this->postJson('/api/v1/admin/subcategories', ['categoryId' => $c['id'], 'name' => 'Latha'])->assertCreated()->json();
        $this->postJson('/api/v1/admin/subcategories', ['categoryId' => $c['id'], 'name' => 'Latha'])->assertStatus(422);
        $this->deleteJson("/api/v1/admin/categories/{$c['id']}")->assertStatus(422);   // subcategory baqi hai
        $this->deleteJson("/api/v1/admin/subcategories/{$s['id']}")->assertOk();
        $this->deleteJson("/api/v1/admin/categories/{$c['id']}")->assertOk();

        $this->product($cat, $black);
        $this->deleteJson("/api/v1/admin/categories/{$cat->id}")->assertStatus(422);   // products hain
        $this->deleteJson("/api/v1/admin/colors/{$black->id}")->assertStatus(422);     // variant use karta hai

        $this->postJson('/api/v1/admin/colors', ['name' => 'Bad', 'hex' => 'red'])->assertStatus(422);
        $col = $this->postJson('/api/v1/admin/colors', ['name' => 'Olive', 'hex' => '#5a5f3a'])->assertCreated()->assertJsonPath('hex', '#5A5F3A')->json();
        $this->deleteJson("/api/v1/admin/colors/{$col['id']}")->assertOk();

        $this->getJson('/api/v1/admin/catalog/meta')->assertOk()->assertJsonStructure(['categories', 'subcategories', 'colors']);
    }
}