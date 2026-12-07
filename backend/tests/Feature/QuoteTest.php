<?php

namespace Tests\Feature;

use App\Models\Coupon;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\VariantStock;
use App\Support\Shop;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\DB;
use Tests\DatabaseTestCase;

class QuoteTest extends DatabaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(CatalogSeeder::class);
    }

    private function variant(): ProductVariant
    {
        return ProductVariant::with('product')->get()->first(fn ($v) => $v->is_active && $v->product && $v->product->status === 'active');
    }

    private function quote(array $lines, string $delivery = 'standard', ?string $code = null)
    {
        return $this->postJson('/api/v1/checkout/quote', ['delivery' => $delivery, 'couponCode' => $code, 'lines' => $lines]);
    }

    public function test_suit_and_double_use_server_prices(): void
    {
        $v = $this->variant();
        $p = (int) $v->price;
        $r = $this->quote([
            ['variantId' => $v->id, 'length' => 'suit', 'qty' => 2],
            ['variantId' => $v->id, 'length' => 'double', 'qty' => 1],
        ])->assertOk();

        $r->assertJsonPath('lines.0.unitPrice', $p);
        $r->assertJsonPath('lines.1.unitPrice', $p * 2);
        $r->assertJsonPath('subtotal', $p * 4);
        $r->assertJsonPath('total', $p * 4 + $r->json('deliveryFee'));
        $r->assertJsonPath('canCheckout', true);
    }

    public function test_client_cannot_send_its_own_price(): void
    {
        $v = $this->variant();
        $this->quote([['variantId' => $v->id, 'length' => 'suit', 'qty' => 1, 'price' => 1, 'unitPrice' => 1]])
            ->assertOk()
            ->assertJsonPath('subtotal', (int) $v->price);
    }

    public function test_delivery_fee_follows_shop_rules(): void
    {
        $v = $this->variant();
        $p = (int) $v->price;

        $small = $this->quote([['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]], 'standard')->assertOk();
        $small->assertJsonPath('deliveryFee', Shop::standardFee($p));

        $smallExpress = $this->quote([['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]], 'express')->assertOk();
        $smallExpress->assertJsonPath('deliveryFee', Shop::expressFee($p));

        $qty = min(50, (int) ceil(Shop::freeAbove() / max(1, $p)));
        $big = $this->quote([['variantId' => $v->id, 'length' => 'suit', 'qty' => $qty]], 'standard')->assertOk();
        $this->assertGreaterThanOrEqual(Shop::freeAbove(), $big->json('subtotal'));
        $big->assertJsonPath('deliveryFee', 0);
    }

    public function test_valid_coupon_reduces_the_total(): void
    {
        Coupon::create(['code' => 'SAVE10', 'type' => 'percent', 'value' => 10, 'min_subtotal' => 0, 'is_active' => true]);
        $v = $this->variant();
        $r = $this->quote([['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]], 'standard', 'SAVE10')->assertOk();

        $r->assertJsonPath('coupon.valid', true);
        $this->assertGreaterThan(0, $r->json('discount'));
        $this->assertSame($r->json('subtotal') - $r->json('discount') + $r->json('deliveryFee'), $r->json('total'));
    }

    public function test_bad_coupon_is_reported_not_thrown(): void
    {
        $v = $this->variant();
        $r = $this->quote([['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]], 'standard', 'NOPE')->assertOk();

        $r->assertJsonPath('coupon.valid', false);
        $r->assertJsonPath('discount', 0);
        $r->assertJsonPath('total', $r->json('subtotal') + $r->json('deliveryFee'));
    }

    public function test_not_enough_stock_blocks_checkout(): void
    {
        $v = $this->variant();
        VariantStock::where('variant_id', $v->id)->update(['quantity_suits' => 0]);
        VariantStock::where('variant_id', $v->id)->first()->update(['quantity_suits' => 1]);

        $this->quote([['variantId' => $v->id, 'length' => 'double', 'qty' => 1]])
            ->assertOk()
            ->assertJsonPath('lines.0.inStock', false)
            ->assertJsonPath('canCheckout', false);
    }

    public function test_inactive_variant_blocks_checkout(): void
    {
        $v = $this->variant();
        DB::table('product_variants')->where('id', $v->id)->update(['is_active' => false]);

        $this->quote([['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]])
            ->assertOk()
            ->assertJsonPath('lines.0.available', false)
            ->assertJsonPath('lines.0.unitPrice', 0)
            ->assertJsonPath('canCheckout', false);
    }

    public function test_quote_changes_nothing(): void
    {
        $v = $this->variant();
        $before = (int) VariantStock::where('variant_id', $v->id)->sum('quantity_suits');

        $this->quote([['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]])->assertOk();

        $this->assertSame(0, Order::count());
        $this->assertSame($before, (int) VariantStock::where('variant_id', $v->id)->sum('quantity_suits'));
    }

    public function test_bad_input_is_refused(): void
    {
        $v = $this->variant();
        $this->postJson('/api/v1/checkout/quote', ['delivery' => 'standard', 'lines' => []])->assertStatus(422);
        $this->postJson('/api/v1/checkout/quote', ['delivery' => 'teleport', 'lines' => [['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]]])->assertStatus(422);
        $this->postJson('/api/v1/checkout/quote', ['delivery' => 'standard', 'lines' => [['variantId' => $v->id, 'length' => 'triple', 'qty' => 1]]])->assertStatus(422);
    }
}