# HH Fabrics - CONTEXT PART 2 (2026-12-05 14:20)


## 1. API route list
```

  GET|HEAD  api/user ............................................................. routes/api.php:17
  GET|HEAD  api/v1/addresses ........................................... Api\AddressController@index
  POST      api/v1/addresses ........................................... Api\AddressController@store
  PUT       api/v1/addresses/{id} ..................................... Api\AddressController@update
  DELETE    api/v1/addresses/{id} .................................... Api\AddressController@destroy
  POST      api/v1/addresses/{id}/default ........................ Api\AddressController@makeDefault
  POST      api/v1/admin/login ....................................... Api\AuthController@adminLogin
  GET|HEAD  api/v1/banners .............................................. Api\BannerController@index
  GET|HEAD  api/v1/categories ......................................... Api\CategoryController@index
  GET|HEAD  api/v1/colors ................................................ Api\ColorController@index
  POST      api/v1/contact .............................................. Api\FormController@contact
  POST      api/v1/forgot-password ....................................... Api\AuthController@forgot
  POST      api/v1/login .................................................. Api\AuthController@login
  POST      api/v1/logout ................................................ Api\AuthController@logout
  GET|HEAD  api/v1/me ........................................................ Api\AuthController@me
  POST      api/v1/newsletter ........................................ Api\FormController@newsletter
  POST      api/v1/orders ................................................ Api\OrderController@store
  GET|HEAD  api/v1/orders ................................................ Api\OrderController@index
  GET|HEAD  api/v1/orders/{no} ............................................ Api\OrderController@show
  POST      api/v1/orders/{no}/cancel ................................... Api\OrderController@cancel
  GET|HEAD  api/v1/pages/{slug} ............................................ Api\PageController@show
  PUT       api/v1/password ...................................... Api\AuthController@changePassword
  GET|HEAD  api/v1/products ............................................ Api\ProductController@index
  GET|HEAD  api/v1/products/{slug} ...................................... Api\ProductController@show
  PUT       api/v1/profile ........................................ Api\AuthController@updateProfile
  POST      api/v1/register ............................................ Api\AuthController@register
  POST      api/v1/reset-password ......................................... Api\AuthController@reset
  GET|HEAD  api/v1/search ..................................................... Api\SearchController
  GET|HEAD  api/v1/settings/public ............................ Api\SettingController@publicSettings
  POST      api/v1/stock-notify ..................................... Api\FormController@stockNotify
  POST      api/v1/swatch-request ........................................ Api\FormController@swatch
  GET|HEAD  api/v1/track-order .............................................. Api\TrackingController
  POST      api/v1/wholesale .......................................... Api\FormController@wholesale
  GET|HEAD  api/v1/wishlist ........................................... Api\WishlistController@index
  POST      api/v1/wishlist/sync ....................................... Api\WishlistController@sync
  PUT       api/v1/wishlist/{slug} .................................... Api\WishlistController@store
  DELETE    api/v1/wishlist/{slug} .................................. Api\WishlistController@destroy

                                                                                 Showing [37] routes

```


## 2. Migration status
```

  Migration name .................................................................... Batch / Status  
  0001_01_01_000000_create_users_table ..................................................... [1] Ran  
  0001_01_01_000001_create_cache_table ..................................................... [1] Ran  
  0001_01_01_000002_create_jobs_table ...................................................... [1] Ran  
  2026_12_05_121020_create_permission_tables ............................................... [1] Ran  
  2026_12_05_121020_create_personal_access_tokens_table .................................... [1] Ran  
  2026_12_05_130001_add_shop_fields_to_users_table ......................................... [1] Ran  
  2026_12_05_130002_create_addresses_table ................................................. [1] Ran  
  2026_12_05_130003_create_categories_table ................................................ [1] Ran  
  2026_12_05_130004_create_colors_table .................................................... [1] Ran  
  2026_12_05_130005_create_products_table .................................................. [1] Ran  
  2026_12_05_130006_create_inventory_tables ................................................ [1] Ran  
  2026_12_05_130007_create_coupons_tables .................................................. [2] Ran  
  2026_12_05_130008_create_cart_and_wishlist_tables ........................................ [2] Ran  
  2026_12_05_130009_create_orders_tables ................................................... [2] Ran  
  2026_12_05_130010_create_payments_and_shipments_tables ................................... [2] Ran  
  2026_12_05_130011_link_stock_reservations_to_orders ...................................... [2] Ran  
  2026_12_05_130012_create_after_sales_tables .............................................. [3] Ran  
  2026_12_05_130013_create_content_and_form_tables ......................................... [3] Ran  
  2026_12_05_130014_create_settings_audit_and_notification_tables .......................... [3] Ran  

```


## 3. Table row counts
```
addresses                         0
audit_logs                        0
banners                           0
cache                             0
cache_locks                       0
cart_items                        0
carts                             0
categories                        4
colors                            9
contact_messages                  0
coupon_usages                     0
coupons                           0
failed_jobs                       0
job_batches                       0
jobs                              0
migrations                        19
model_has_permissions             0
model_has_roles                   3
newsletter_subscribers            1
notifications                     0
order_items                       2
order_sequences                   1
order_status_histories            3
orders                            2
pages                             5
password_reset_tokens             0
payment_proofs                    0
payments                          2
permissions                       19
personal_access_tokens            2
product_images                    0
product_variants                  10
products                          3
return_request_items              0
return_requests                   0
reviews                           0
role_has_permissions              48
roles                             5
sessions                          0
settings                          20
shipment_events                   0
shipments                         0
stock_movements                   13
stock_notifications               0
stock_reservations                0
subcategories                     3
swatch_requests                   0
users                             3
variant_stocks                    10
warehouses                        1
wholesale_inquiries               0
wishlists                         0
```


## 4. Backend tests
```

   PASS  Tests\Unit\ExampleTest
  Γ£ô that true is true

   PASS  Tests\Feature\ExampleTest
  Γ£ô the application returns a successful response                                              0.16s  

  Tests:    2 passed (2 assertions)
  Duration: 0.44s

```


## 5. Migrations: after-sales, payments/shipments, coupons

### backend\database\migrations\2026_12_05_130012_create_after_sales_tables.php
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Return / exchange: delivery ke 7 din ke andar (rule code mein check hota hai).
        Schema::create('return_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('type', 10)->default('return');          // return | exchange
            $table->string('reason', 160);
            $table->text('details')->nullable();
            $table->string('status', 16)->default('pending')->index();   // pending | approved | rejected | completed
            $table->string('resolution', 20)->nullable();           // refund | exchange | store_credit
            $table->string('admin_note', 255)->nullable();
            $table->foreignId('decided_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('decided_at')->nullable();
            $table->timestamps();
        });

        Schema::create('return_request_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('return_request_id')->constrained()->cascadeOnDelete();
            $table->foreignId('order_item_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('quantity')->default(1);
            $table->timestamps();
        });

        // Review: sirf verified purchase, admin approval ke baad public.
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('order_item_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedTinyInteger('rating');
            $table->string('title', 120)->nullable();
            $table->text('body');
            $table->string('status', 12)->default('pending')->index();   // pending | approved | rejected
            $table->foreignId('moderated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('moderated_at')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'product_id']);
            $table->index(['product_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reviews');
        Schema::dropIfExists('return_request_items');
        Schema::dropIfExists('return_requests');
    }
};
```

### backend\database\migrations\2026_12_05_130010_create_payments_and_shipments_tables.php
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('method', 20);                     // cod | ibft | easypaisa | jazzcash
            $table->unsignedInteger('amount');
            $table->string('status', 24)->default('pending')->index();   // pending | awaiting_verification | verified | rejected | collected | refunded
            $table->string('reference', 120)->nullable();     // transaction ID / reference
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->string('notes', 255)->nullable();
            $table->timestamps();
            $table->index('order_id');
        });

        // Payment proof screenshots: private storage, public URL nahi.
        Schema::create('payment_proofs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payment_id')->constrained()->cascadeOnDelete();
            $table->string('path');
            $table->string('original_name', 160)->nullable();
            $table->string('mime', 100);
            $table->unsignedInteger('size_bytes');
            $table->timestamps();
        });

        Schema::create('shipments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('courier', 80)->nullable();
            $table->string('tracking_number', 80)->nullable()->index();
            $table->string('tracking_url', 255)->nullable();
            $table->string('status', 24)->default('pending')->index();
            $table->unsignedInteger('shipping_cost')->nullable();   // profit report ke liye
            $table->timestamp('shipped_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamps();
        });

        Schema::create('shipment_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shipment_id')->constrained()->cascadeOnDelete();
            $table->string('status', 24);
            $table->string('description', 255)->nullable();
            $table->timestamp('occurred_at');
            $table->timestamps();
            $table->index(['shipment_id', 'occurred_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shipment_events');
        Schema::dropIfExists('shipments');
        Schema::dropIfExists('payment_proofs');
        Schema::dropIfExists('payments');
    }
};
```

### backend\database\migrations\2026_12_05_130007_create_coupons_tables.php
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('coupons', function (Blueprint $table) {
            $table->id();
            $table->string('code', 40)->unique();
            $table->string('type', 10);                       // percent | fixed
            $table->unsignedInteger('value');                 // percent ya Rs.
            $table->unsignedInteger('min_subtotal')->default(0);
            $table->unsignedInteger('max_discount')->nullable();
            $table->unsignedInteger('usage_limit')->nullable();
            $table->unsignedSmallInteger('per_user_limit')->nullable();
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('coupons');
    }
};
```


## 6. Backend code (orders, auth, routes)

### backend\routes\api.php
```php
<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BannerController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ColorController;
use App\Http\Controllers\Api\FormController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PageController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\SearchController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\TrackingController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::prefix('v1')->group(function () {
    // Public catalog + content
    Route::get('categories', [CategoryController::class, 'index']);
    Route::get('colors', [ColorController::class, 'index']);
    Route::get('products', [ProductController::class, 'index']);
    Route::get('products/{slug}', [ProductController::class, 'show']);
    Route::get('search', SearchController::class);
    Route::get('banners', [BannerController::class, 'index']);
    Route::get('pages/{slug}', [PageController::class, 'show']);
    Route::get('settings/public', [SettingController::class, 'publicSettings']);

    // Orders (guest ya login) + tracking
    Route::post('orders', [OrderController::class, 'store'])->middleware('throttle:10,1');
    Route::get('track-order', TrackingController::class)->middleware('throttle:10,1');

    // Auth
    Route::post('register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('admin/login', [AuthController::class, 'adminLogin'])->middleware('throttle:10,1');
    Route::post('forgot-password', [AuthController::class, 'forgot'])->middleware('throttle:5,1');
    Route::post('reset-password', [AuthController::class, 'reset'])->middleware('throttle:5,1');
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
        Route::put('profile', [AuthController::class, 'updateProfile']);
        Route::put('password', [AuthController::class, 'changePassword']);

        Route::get('addresses', [\App\Http\Controllers\Api\AddressController::class, 'index']);
        Route::post('addresses', [\App\Http\Controllers\Api\AddressController::class, 'store']);
        Route::put('addresses/{id}', [\App\Http\Controllers\Api\AddressController::class, 'update']);
        Route::delete('addresses/{id}', [\App\Http\Controllers\Api\AddressController::class, 'destroy']);
        Route::post('addresses/{id}/default', [\App\Http\Controllers\Api\AddressController::class, 'makeDefault']);

        Route::get('wishlist', [\App\Http\Controllers\Api\WishlistController::class, 'index']);
        Route::post('wishlist/sync', [\App\Http\Controllers\Api\WishlistController::class, 'sync']);
        Route::put('wishlist/{slug}', [\App\Http\Controllers\Api\WishlistController::class, 'store']);
        Route::delete('wishlist/{slug}', [\App\Http\Controllers\Api\WishlistController::class, 'destroy']);
        Route::get('orders', [OrderController::class, 'index']);
        Route::get('orders/{no}', [OrderController::class, 'show']);
        Route::post('orders/{no}/cancel', [OrderController::class, 'cancel']);
    });

    // Public forms (rate limited)
    Route::middleware('throttle:5,1')->group(function () {
        Route::post('contact', [FormController::class, 'contact']);
        Route::post('wholesale', [FormController::class, 'wholesale']);
        Route::post('swatch-request', [FormController::class, 'swatch']);
        Route::post('newsletter', [FormController::class, 'newsletter']);
        Route::post('stock-notify', [FormController::class, 'stockNotify']);
    });
});
```

### backend\app\Services\OrderService.php
```php
<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ProductVariant;
use App\Models\StockReservation;
use App\Models\User;
use App\Models\VariantStock;
use Illuminate\Support\Facades\DB;

class OrderService
{
    public function deliveryFee(int $subtotal, string $method): int
    {
        if ($subtotal <= 0) return 0;
        if ($method === 'express') return config('shop.fees.express');
        return $subtotal >= config('shop.free_delivery_above') ? 0 : config('shop.fees.standard');
    }

    /** $d = validated checkout data (fullName, phone, city, address, payment, delivery, lines...). */
    public function place(array $d, ?User $user): Order
    {
        // Same variant + length wali lines ek kar do
        $merged = [];
        foreach ($d['lines'] as $l) {
            $k = $l['variantId'] . '-' . $l['length'];
            $merged[$k] = [
                'variantId' => (int) $l['variantId'],
                'length' => $l['length'],
                'qty' => ($merged[$k]['qty'] ?? 0) + (int) $l['qty'],
            ];
        }
        $want = array_values($merged);

        return DB::transaction(function () use ($want, $d, $user) {
            $ids = collect($want)->pluck('variantId')->unique()->sort()->values();

            $variants = ProductVariant::with(['product', 'color', 'images'])->whereIn('id', $ids)->get()->keyBy('id');
            // Stock rows ko ek hi tarteeb mein lock karte hain (deadlock se bachne ke liye)
            $stocks = VariantStock::whereIn('variant_id', $ids)->orderBy('variant_id')->orderBy('id')->lockForUpdate()->get()->groupBy('variant_id');
            $reserved = StockReservation::whereIn('variant_id', $ids)->where('status', 'active')->where('expires_at', '>', now())
                ->selectRaw('variant_id, SUM(quantity) as q')->groupBy('variant_id')->pluck('q', 'variant_id');

            $subtotal = 0;
            $need = [];
            $items = [];
            foreach ($want as $l) {
                $v = $variants->get($l['variantId']);
                if (! $v || ! $v->is_active || ! $v->product || $v->product->status !== 'active') {
                    abort(422, 'One of the items in your cart is no longer available.');
                }
                $mult = $l['length'] === 'double' ? 2 : 1;
                $unit = $v->price * $mult;
                $line = $unit * $l['qty'];
                $subtotal += $line;
                $need[$v->id] = ($need[$v->id] ?? 0) + $l['qty'] * $mult;
                $items[] = [
                    'variant_id' => $v->id, 'product_name' => $v->product->name, 'product_slug' => $v->product->slug,
                    'sku' => $v->sku, 'color_name' => $v->color->name, 'color_hex' => $v->color->hex,
                    'length' => $l['length'], 'quantity' => $l['qty'], 'unit_price' => $unit, 'line_total' => $line,
                    'image_path' => $v->images->first()?->path,
                ];
            }

            foreach ($need as $vid => $suits) {
                $avail = (int) $stocks->get($vid, collect())->sum('quantity_suits') - (int) ($reserved[$vid] ?? 0);
                if ($suits > max(0, $avail)) {
                    $v = $variants[$vid];
                    abort(409, 'Only ' . max(0, $avail) . ' suit(s) of ' . $v->product->name . ' in ' . $v->color->name . ' are left.');
                }
            }

            $fee = $this->deliveryFee($subtotal, $d['delivery']);
            $number = $this->nextNumber();

            $order = Order::create([
                'order_number' => $number, 'user_id' => $user?->id,
                'customer_name' => $d['fullName'], 'customer_phone' => $d['phone'], 'customer_email' => $d['email'] ?? null,
                'city' => $d['city'], 'address_line' => $d['address'], 'postal_code' => $d['postalCode'] ?? null,
                'customer_notes' => $d['notes'] ?? null,
                'subtotal' => $subtotal, 'delivery_fee' => $fee, 'discount_total' => 0, 'total' => $subtotal + $fee,
                'delivery_method' => $d['delivery'], 'payment_method' => $d['payment'],
                'order_status' => 'pending', 'payment_status' => 'unpaid', 'placed_at' => now(),
            ]);

            foreach ($items as $i) $order->items()->create($i);

            $order->payments()->create(['method' => $d['payment'], 'amount' => $order->total, 'status' => 'pending']);
            DB::table('order_status_histories')->insert([
                'order_id' => $order->id, 'from_status' => null, 'to_status' => 'pending', 'kind' => 'order',
                'note' => 'Order placed', 'changed_by' => $user?->id, 'created_at' => now(), 'updated_at' => now(),
            ]);

            // Stock kaato (jis warehouse mein zyada ho wahan se pehle) aur ledger likho
            foreach ($need as $vid => $suits) {
                $left = $suits;
                foreach ($stocks->get($vid, collect())->sortByDesc('quantity_suits') as $row) {
                    if ($left <= 0) break;
                    $take = min($left, (int) $row->quantity_suits);
                    if ($take <= 0) continue;
                    $row->quantity_suits -= $take;
                    $row->save();
                    DB::table('stock_movements')->insert([
                        'variant_id' => $vid, 'warehouse_id' => $row->warehouse_id, 'type' => 'sale',
                        'quantity_change' => -$take, 'quantity_after' => $row->quantity_suits,
                        'reason' => 'Order ' . $number, 'reference_type' => 'order', 'reference_id' => $order->id,
                        'user_id' => $user?->id, 'created_at' => now(), 'updated_at' => now(),
                    ]);
                    $left -= $take;
                }
            }

            return $order->load('items');
        });
    }

    public function cancel(Order $order, ?string $reason, ?User $by): Order
    {
        return DB::transaction(function () use ($order, $reason, $by) {
            $o = Order::whereKey($order->id)->lockForUpdate()->first();
            if (! in_array($o->order_status, ['pending', 'confirmed', 'packed'], true)) {
                abort(422, 'This order can no longer be cancelled.');
            }

            $moves = DB::table('stock_movements')->where('reference_type', 'order')->where('reference_id', $o->id)->where('type', 'sale')->get();
            foreach ($moves as $m) {
                $row = VariantStock::where('variant_id', $m->variant_id)->where('warehouse_id', $m->warehouse_id)->lockForUpdate()->first();
                if (! $row) continue;
                $row->quantity_suits += abs($m->quantity_change);
                $row->save();
                DB::table('stock_movements')->insert([
                    'variant_id' => $m->variant_id, 'warehouse_id' => $m->warehouse_id, 'type' => 'return',
                    'quantity_change' => abs($m->quantity_change), 'quantity_after' => $row->quantity_suits,
                    'reason' => 'Cancelled ' . $o->order_number, 'reference_type' => 'order', 'reference_id' => $o->id,
                    'user_id' => $by?->id, 'created_at' => now(), 'updated_at' => now(),
                ]);
            }

            $from = $o->order_status;
            $o->update(['order_status' => 'cancelled', 'cancelled_at' => now(), 'cancel_reason' => $reason]);
            DB::table('order_status_histories')->insert([
                'order_id' => $o->id, 'from_status' => $from, 'to_status' => 'cancelled', 'kind' => 'order',
                'note' => $reason, 'changed_by' => $by?->id, 'created_at' => now(), 'updated_at' => now(),
            ]);

            return $o->load('items');
        });
    }

    /** HH-2026-0001: row-lock ke saath, taake do orders ko ek number na mile. */
    private function nextNumber(): string
    {
        $year = (int) now()->format('Y');
        DB::table('order_sequences')->insertOrIgnore(['year' => $year, 'last_number' => 0]);
        $seq = DB::table('order_sequences')->where('year', $year)->lockForUpdate()->first();
        $n = $seq->last_number + 1;
        DB::table('order_sequences')->where('year', $year)->update(['last_number' => $n]);
        return sprintf('HH-%d-%04d', $year, $n);
    }
}
```

### backend\app\Http\Controllers\Api\OrderController.php
```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use App\Support\Phone;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(private OrderService $orders) {}

    // Guest ya login, dono chalte hain. Token ho to order us user se jur jata hai.
    public function store(Request $r)
    {
        $r->merge(['phone' => Phone::normalize((string) $r->input('phone'))]);
        $d = $r->validate([
            'fullName' => 'required|string|min:3|max:120',
            'phone' => ['required', 'regex:/^03\d{9}$/'],
            'email' => 'nullable|email|max:160',
            'city' => 'required|string|max:80',
            'address' => 'required|string|min:10|max:255',
            'postalCode' => 'nullable|string|max:12',
            'notes' => 'nullable|string|max:1000',
            'payment' => 'required|in:cod,ibft,easypaisa,jazzcash',
            'delivery' => 'required|in:standard,express',
            'lines' => 'required|array|min:1|max:30',
            'lines.*.variantId' => 'required|integer|exists:product_variants,id',
            'lines.*.length' => 'required|in:suit,double',
            'lines.*.qty' => 'required|integer|min:1|max:50',
        ]);

        $order = $this->orders->place($d, $r->user('sanctum'));
        return (new OrderResource($order))->response()->setStatusCode(201);
    }

    public function index(Request $r)
    {
        $list = Order::with('items')->where('user_id', $r->user()->id)->orderByDesc('id')->get();
        return OrderResource::collection($list);
    }

    public function show(Request $r, string $no)
    {
        $o = Order::with('items')->where('order_number', $no)->where('user_id', $r->user()->id)->firstOrFail();
        return new OrderResource($o);
    }

    public function cancel(Request $r, string $no)
    {
        $o = Order::where('order_number', $no)->where('user_id', $r->user()->id)->firstOrFail();
        $reason = $r->validate(['reason' => 'nullable|string|max:255'])['reason'] ?? 'Cancelled by customer';
        return new OrderResource($this->orders->cancel($o, $reason, $r->user()));
    }
}
```

### backend\app\Http\Controllers\Api\AuthController.php
```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\Phone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;

class AuthController extends Controller
{
    private function publicUser(User $u): array
    {
        return ['id' => $u->id, 'name' => $u->name, 'email' => $u->email, 'phone' => $u->phone ?? ''];
    }

    public function register(Request $r)
    {
        $r->merge(['phone' => Phone::normalize((string) $r->input('phone'))]);
        $d = $r->validate([
            'name' => 'required|string|min:2|max:120',
            'email' => 'required|email|max:160|unique:users,email',
            'phone' => ['required', 'regex:/^03\d{9}$/', 'unique:users,phone'],
            'password' => 'required|string|min:6|max:100',
        ]);

        $u = User::create($d);
        if (Role::where('name', 'customer')->exists()) $u->assignRole('customer');
        $u->forceFill(['last_login_at' => now()])->save();

        return response()->json(['token' => $u->createToken('web')->plainTextToken, 'user' => $this->publicUser($u)], 201);
    }

    public function login(Request $r)
    {
        $d = $r->validate(['identifier' => 'required|string', 'password' => 'required|string']);
        $id = trim($d['identifier']);
        $q = User::query();
        $u = str_contains($id, '@') ? $q->where('email', $id)->first() : $q->where('phone', Phone::normalize($id))->first();

        if (! $u || ! $u->is_active || ! Hash::check($d['password'], $u->password)) {
            return response()->json(['message' => 'Incorrect phone/email or password.'], 401);
        }
        $u->forceFill(['last_login_at' => now()])->save();

        return ['token' => $u->createToken('web')->plainTextToken, 'user' => $this->publicUser($u)];
    }

    public function adminLogin(Request $r)
    {
        $d = $r->validate(['email' => 'required|email', 'password' => 'required|string']);
        $u = User::query()->where('email', $d['email'])->first();

        $isStaff = $u && $u->roles()->where('name', '!=', 'customer')->exists();
        if (! $u || ! $u->is_active || ! $isStaff || ! Hash::check($d['password'], $u->password)) {
            return response()->json(['message' => 'Incorrect email or password.'], 401);
        }
        $u->forceFill(['last_login_at' => now()])->save();

        return [
            'token' => $u->createToken('admin', ['admin'])->plainTextToken,
            'user' => [
                'id' => $u->id, 'name' => $u->name, 'email' => $u->email,
                'roles' => $u->getRoleNames(),
                'permissions' => $u->getAllPermissions()->pluck('name')->values(),
            ],
        ];
    }

    public function updateProfile(Request $r)
    {
        $u = $r->user();
        $r->merge(['phone' => Phone::normalize((string) $r->input('phone'))]);
        $d = $r->validate([
            'name' => 'required|string|min:2|max:120',
            'email' => ['required', 'email', 'max:160', Rule::unique('users', 'email')->ignore($u->id)],
            'phone' => ['required', 'regex:/^03\d{9}$/', Rule::unique('users', 'phone')->ignore($u->id)],
        ]);
        $u->update($d);
        return $this->publicUser($u->fresh());
    }

    public function changePassword(Request $r)
    {
        $d = $r->validate(['current' => 'required|string', 'password' => 'required|string|min:6|max:100']);
        if (! Hash::check($d['current'], $r->user()->password)) {
            return response()->json(['message' => 'Current password is incorrect.'], 422);
        }
        $r->user()->forceFill(['password' => $d['password']])->save();
        return response()->json(['message' => 'Password updated.']);
    }

    public function me(Request $r)
    {
        return $this->publicUser($r->user());
    }

    public function logout(Request $r)
    {
        $r->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'Signed out.']);
    }

    public function forgot(Request $r)
    {
        $r->validate(['email' => 'required|email']);
        Password::sendResetLink($r->only('email'));
        return response()->json(['message' => 'If an account exists for this email, a reset link has been sent.']);
    }

    public function reset(Request $r)
    {
        $r->validate(['email' => 'required|email', 'token' => 'required|string', 'password' => 'required|string|min:6|max:100']);
        $status = Password::reset($r->only('email', 'password', 'token'), function ($user, $password) {
            $user->forceFill(['password' => $password])->save();
            $user->tokens()->delete();
        });

        return $status === Password::PASSWORD_RESET
            ? response()->json(['message' => 'Password updated.'])
            : response()->json(['message' => 'This reset link is invalid or has expired.'], 422);
    }
}
```

### backend\app\Models\Order.php
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'order_number', 'user_id', 'customer_name', 'customer_phone', 'customer_email', 'city', 'address_line',
        'postal_code', 'customer_notes', 'subtotal', 'delivery_fee', 'discount_total', 'total', 'coupon_id',
        'coupon_code', 'delivery_method', 'payment_method', 'order_status', 'payment_status', 'placed_at',
        'cancelled_at', 'cancel_reason',
    ];
    protected $casts = ['placed_at' => 'datetime', 'cancelled_at' => 'datetime'];

    public function user() { return $this->belongsTo(User::class); }
    public function items() { return $this->hasMany(OrderItem::class); }
    public function payments() { return $this->hasMany(Payment::class); }
    public function shipments() { return $this->hasMany(Shipment::class); }
    public function histories() { return $this->hasMany(OrderStatusHistory::class); }

    /** Frontend ke 4 steps: placed, confirmed, shipped, delivered (ya cancelled). */
    public function frontendStatus(): string
    {
        return match ($this->order_status) {
            'confirmed', 'processing', 'packed' => 'confirmed',
            'shipped', 'out_for_delivery' => 'shipped',
            'delivered', 'completed', 'returned' => 'delivered',
            'cancelled' => 'cancelled',
            default => 'placed',
        };
    }
}
```

### backend\database\seeders\RolesAndPermissionsSeeder.php
```php
<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'dashboard.view',
            'orders.view', 'orders.manage',
            'payments.verify',
            'products.manage', 'categories.manage',
            'inventory.view', 'inventory.adjust',
            'customers.view',
            'returns.manage', 'reviews.moderate',
            'shipments.manage', 'coupons.manage',
            'content.manage', 'inquiries.view',
            'reports.view', 'audit.view',
            'settings.manage', 'users.manage',
        ];

        foreach ($permissions as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        $roles = [
            'super_admin' => $permissions,
            'manager' => array_values(array_diff($permissions, ['users.manage', 'settings.manage'])),
            'staff' => ['dashboard.view', 'orders.view', 'orders.manage', 'inventory.view', 'shipments.manage', 'customers.view'],
            'support' => ['dashboard.view', 'orders.view', 'customers.view', 'returns.manage', 'reviews.moderate', 'inquiries.view'],
            'customer' => [],
        ];

        foreach ($roles as $name => $list) {
            $role = Role::findOrCreate($name, 'web');
            $role->syncPermissions($list);
        }

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }
}
```


## 7. Frontend files (current state)

### frontend\src\app\core\services\order.ts
```ts
import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, delay, of, switchMap, tap, throwError, timer } from 'rxjs';
import { API } from './catalog';
import { AuthService } from './auth';
import { deliveryFee } from '../config/commerce';
import { Order, OrderInput } from '../models/order';

const KEY = 'hh_orders';
const digits = (s: string) => (s ?? '').replace(/\D/g, '').slice(-10);

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  orders = signal<Order[]>(this.read());

  constructor() {
    // Login hone par server se apne orders le aao (asli API mode mein)
    effect(() => {
      const u = this.auth.user();
      if (API.mockOrders || !this.browser || !u) return;
      this.http.get<Order[]>(`${API.base}/orders`).subscribe({
        next: list => {
          const have = new Set(list.map(o => o.orderNo));
          this.save([...list, ...this.orders().filter(o => !have.has(o.orderNo))]);
        },
        error: () => { /* token nahi ya network band: local cache se kaam chalega */ },
      });
    });
  }

  /** Login user ke orders (userId ya phone number match). */
  mine = computed(() => {
    const u = this.auth.user();
    if (!u) return [];
    return this.orders().filter(o => o.userId === u.id || (!o.userId && digits(o.phone) === digits(u.phone)));
  });

  place(input: OrderInput): Observable<Order> {
    if (!API.mockOrders) return this.http.post<Order>(`${API.base}/orders`, input).pipe(tap(o => this.save([o, ...this.orders()])));
    // "Order failed" page test: localStorage.setItem('hh_fail', '1')
    if (this.browser && localStorage.getItem('hh_fail') === '1') {
      return timer(600).pipe(switchMap(() => throwError(() => new Error('Simulated failure'))));
    }
    return of(this.build(input)).pipe(delay(700), tap(o => this.save([o, ...this.orders()])));
  }

  get(no: string): Order | null { return this.orders().find(o => o.orderNo === no) ?? null; }

  patch(no: string, p: Partial<Order>) { this.save(this.orders().map(o => (o.orderNo === no ? { ...o, ...p } : o))); }

  private read(): Order[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
  }
  private save(l: Order[]) {
    const list = l.slice(0, 50);
    this.orders.set(list);
    if (this.browser) localStorage.setItem(KEY, JSON.stringify(list));
  }
  // Sirf mock. Asli backend price, stock aur order number khud banata hai.
  private build(i: OrderInput): Order {
    const subtotal = i.lines.reduce((s, l) => s + l.price * l.qty, 0);
    const fee = deliveryFee(subtotal, i.delivery);
    const no = `HH-${new Date().getFullYear()}-${String(1001 + this.orders().length).padStart(4, '0')}`;
    return {
      orderNo: no, createdAt: new Date().toISOString(), status: 'placed', userId: this.auth.user()?.id,
      customerName: i.fullName, phone: i.phone, email: i.email,
      city: i.city, address: i.address, postalCode: i.postalCode, notes: i.notes,
      payment: i.payment, delivery: i.delivery, lines: i.lines,
      subtotal, deliveryFee: fee, total: subtotal + fee,
    };
  }
}
```

### frontend\src\app\core\services\admin-auth.ts
```ts
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface AdminUser { id: number; name: string; email: string; role: string; }

const SESSION = 'hh_admin_session';

// MOCK admin login (sirf frontend ke liye). Backend par Laravel Sanctum + Spatie roles se badal jayega.
// Integration ke waqt ye hard-coded account hata dena.
const ADMINS = [
  { id: 1, name: 'HH Admin', email: 'admin@hhfabrics.test', password: 'Admin@12345', role: 'super_admin' },
];

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  user = signal<AdminUser | null>(this.load());
  isAdmin = computed(() => !!this.user());

  private load(): AdminUser | null {
    if (!this.browser) return null;
    try { return JSON.parse(localStorage.getItem(SESSION) ?? 'null'); } catch { return null; }
  }

  /** Error message wapas karta hai, ya null agar kamyab. */
  login(email: string, password: string): string | null {
    const a = ADMINS.find(x => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password);
    if (!a) return 'Incorrect email or password.';
    const { password: _p, ...pub } = a;
    this.user.set(pub);
    if (this.browser) localStorage.setItem(SESSION, JSON.stringify(pub));
    return null;
  }
  logout() {
    this.user.set(null);
    if (this.browser) localStorage.removeItem(SESSION);
  }
}
```

### frontend\src\app\core\guards\admin.ts
```ts
import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AdminAuthService } from '../services/admin-auth';

export const adminGuard: CanActivateFn = () => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true; // server par render hone dein, browser par check hoga
  return inject(AdminAuthService).isAdmin() ? true : inject(Router).createUrlTree(['/admin/login']);
};
```

### frontend\src\app\features\account\write-review\write-review.ts
```ts
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order';
import { ReviewService } from '../../../core/services/review';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-write-review',
  imports: [RouterLink],
  template: `
<div class="max-w-[780px] flex flex-col gap-gutter-xl">
  <div class="flex flex-col gap-gutter-xs">
    <a [routerLink]="['/account/orders', no]" class="font-label text-label-md text-light-secondary hover:underline flex items-center gap-1">
      <span class="material-symbols-outlined text-title-md">arrow_back</span>
      <span>Back to Order #{{ no }}</span>
    </a>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">Write a Review</h1>
  </div>

  @if (!line()) {
    <p class="font-body text-body-md">We could not find this item in your order.</p>
  } @else if (order()!.status !== 'delivered') {
    <p class="font-body text-body-md">You can review this fabric once your order is delivered.</p>
  } @else if (reviews.has(no, slug)) {
    <p class="font-body text-body-md">Thank you, your review for this fabric was already saved.</p>
  } @else {
    <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex items-center gap-gutter-md">
      <div class="w-16 h-20 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-secondary shrink-0">
        <span class="material-symbols-outlined">texture</span>
      </div>
      <div class="flex flex-col">
        <span class="font-label text-label-sm uppercase text-light-secondary">Verified Purchase</span>
        <span class="font-headline text-title-lg text-light-on-surface">{{ line()!.name }} &mdash; {{ line()!.color }}</span>
        <span class="font-body text-body-sm text-light-on-surface-variant">{{ line()!.length === 'double' ? 'Double Suit (9 m)' : 'Single Suit (4.5 m)' }} &middot; Order #{{ no }}</span>
      </div>
    </div>

    <form (submit)="submit($event, f)" #f class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-md">
      <div class="flex flex-col gap-1">
        <span class="font-label text-body-sm text-light-on-surface">Overall Rating</span>
        <div class="flex items-center gap-1 text-taupe-gold" role="radiogroup" aria-label="Rating">
          @for (n of stars; track n) {
            <button type="button" (click)="rating.set(n)" [attr.aria-label]="n + ' star'" [attr.aria-checked]="n === rating()" role="radio" class="w-11 h-11 inline-flex items-center justify-center">
              <span class="material-symbols-outlined text-headline-md" [style.font-variation-settings]="fill(n)">star</span>
            </button>
          }
        </div>
      </div>

      <label class="flex flex-col gap-1">
        <span class="font-label text-body-sm text-light-on-surface">Review Title</span>
        <input name="title" type="text" maxlength="80" placeholder="e.g. Crisp fall and true shade" class="min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md">
      </label>

      <label class="flex flex-col gap-1">
        <span class="font-label text-body-sm text-light-on-surface">Your Experience</span>
        <textarea name="text" rows="4" required placeholder="Tell us about the fabric, drape and colour" class="p-gutter-md rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md"></textarea>
      </label>

      <button type="submit" class="self-start min-h-[48px] px-gutter-xl rounded-sm bg-light-primary text-light-on-primary border border-taupe-gold/70 font-label text-label-lg hover:bg-light-primary-container">
        Submit Review
      </button>
    </form>
  }
</div>
  `,
})
export class WriteReview {
  private orders = inject(OrderService);
  private toast = inject(ToastService);
  private router = inject(Router);
  reviews = inject(ReviewService);
  private p = inject(ActivatedRoute).snapshot.paramMap;
  no = this.p.get('no') ?? '';
  slug = this.p.get('slug') ?? '';
  stars = [1, 2, 3, 4, 5];
  rating = signal(5);

  order = computed(() => this.orders.orders().find(o => o.orderNo === this.no) ?? null);
  line = computed(() => this.order()?.lines.find(l => l.productSlug === this.slug) ?? null);

  fill(n: number) { return n <= this.rating() ? "'FILL' 1" : "'FILL' 0"; }
  submit(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    const title = String(d.get('title') ?? '').trim();
    const body = String(d.get('text') ?? '').trim();
    this.reviews.add(this.no, this.slug, this.rating(), title ? title + ' - ' + body : body);
    this.toast.success('Thank you. Your review has been submitted for moderation.');
    this.router.navigate(['/account/orders', this.no]);
  }
}
```
