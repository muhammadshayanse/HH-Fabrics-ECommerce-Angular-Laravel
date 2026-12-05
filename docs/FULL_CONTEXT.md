# HH Fabrics - FULL CONTEXT (2026-12-05 14:17)


## 1. Versions
```
PHP: PHP 8.5.9 (cli) (built: Jul 28 2026 13:21:17) (NTS Visual C++ 2022 x64)
Laravel: Laravel Framework 13.45.0
Composer: Composer version 2.10.1 2026-06-04 10:25:59
Node: v24.16.0  npm: 11.13.0
```


## 2. Git (last 25 commits + status)
```
43474a3 HH Fabrics: Angular storefront + admin panel (frontend phase)
cb7e3f8 Restore F1-F5 frontend, add Stitch images and Material Symbols
4a64d61 Revert "F0: Angular + Tailwind 4 + HH theme setup"
00769bf F0: Angular + Tailwind 4 + HH theme setup
4daf89d feat: real logo in header, footer, drawer
bc755b6 fix: real logo and favicon set
578ee30 feat: F5 cart, checkout, order success and failed
0986484 fix: SSR server routes (wildcards only)
b0f0451 fix: SSR render modes for dynamic routes
2306286 feat: frontend F1 to F4
--- status ---
 M .gitignore
 D _backup_routes_step3.ts
 D _backup_routes_step4.ts
 D _backup_routes_step5.ts
 D _backup_routes_step6.ts
 D _backup_routes_step7.ts
 D footer.dark.bak.html
 M frontend/src/app/app.config.ts
 M frontend/src/app/core/services/address.ts
 M frontend/src/app/core/services/auth.ts
 M frontend/src/app/core/services/catalog.ts
 M frontend/src/app/core/services/order.ts
 M frontend/src/app/core/services/wishlist.ts
 M frontend/src/app/features/account/profile/profile.ts
 M frontend/src/app/features/auth/forgot-reset/forgot-reset.ts
 M frontend/src/app/features/auth/sign-in/sign-in.ts
 M frontend/src/app/features/tracking/track-order/track-order.ts
 M frontend/src/styles.css
?? backend/
?? database/
?? docs/FULL_CONTEXT.md
?? docs/PROJECT_CONTEXT.md
?? frontend/src/app/core/interceptors/
```


## 3. Admin routes still on placeholder (frontend remaining)
```ts
{ path: '**', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Page not found' } },
```


## 4. Frontend core/services: API (HttpClient) vs mock/localStorage
```
address.ts                     http=True  mock/local=True  lines=67
admin-aftersales.ts            http=False mock/local=False lines=55
admin-auth.ts                  http=False mock/local=True  lines=38
admin-catalog.ts               http=False mock/local=True  lines=117
admin-data.ts                  http=False mock/local=True  lines=21
admin-inventory.ts             http=False mock/local=False lines=86
admin-ops.ts                   http=False mock/local=True  lines=122
admin-system.ts                http=False mock/local=False lines=220
auth.ts                        http=True  mock/local=True  lines=148
cart.ts                        http=False mock/local=True  lines=47
catalog.ts                     http=True  mock/local=True  lines=60
compare.ts                     http=False mock/local=True  lines=27
order.ts                       http=True  mock/local=True  lines=78
review.ts                      http=False mock/local=True  lines=22
toast.ts                       http=False mock/local=False lines=18
ui.ts                          http=False mock/local=False lines=17
wishlist.ts                    http=True  mock/local=True  lines=53
```


## 5. Frontend mock files still present
```
categories.json  0.3 KB
products.json  2 KB
```


## 6. Frontend file tree (src\app, names only)
```
frontend\src\app\app.config.server.ts
frontend\src\app\app.config.ts
frontend\src\app\app.css
frontend\src\app\app.html
frontend\src\app\app.routes.server.ts
frontend\src\app\app.routes.ts
frontend\src\app\app.spec.ts
frontend\src\app\app.ts
frontend\src\app\core\config\commerce.ts
frontend\src\app\core\config\site.ts
frontend\src\app\core\guards\admin.ts
frontend\src\app\core\guards\auth.ts
frontend\src\app\core\interceptors\token.ts
frontend\src\app\core\mock\admin-mock.ts
frontend\src\app\core\models\catalog.ts
frontend\src\app\core\models\order.ts
frontend\src\app\core\services\address.ts
frontend\src\app\core\services\admin-aftersales.ts
frontend\src\app\core\services\admin-auth.ts
frontend\src\app\core\services\admin-catalog.ts
frontend\src\app\core\services\admin-data.ts
frontend\src\app\core\services\admin-inventory.ts
frontend\src\app\core\services\admin-ops.ts
frontend\src\app\core\services\admin-system.ts
frontend\src\app\core\services\auth.ts
frontend\src\app\core\services\cart.ts
frontend\src\app\core\services\catalog.ts
frontend\src\app\core\services\compare.ts
frontend\src\app\core\services\order.ts
frontend\src\app\core\services\review.ts
frontend\src\app\core\services\toast.ts
frontend\src\app\core\services\ui.ts
frontend\src\app\core\services\wishlist.ts
frontend\src\app\features\account\addresses\addresses.ts
frontend\src\app\features\account\order-detail\order-detail.ts
frontend\src\app\features\account\orders\orders.ts
frontend\src\app\features\account\overview\overview.ts
frontend\src\app\features\account\profile\profile.ts
frontend\src\app\features\account\return-request\return-request.ts
frontend\src\app\features\account\wishlist\wishlist.ts
frontend\src\app\features\account\write-review\write-review.ts
frontend\src\app\features\admin\banners\admin-banners.ts
frontend\src\app\features\admin\coupons\admin-coupons.ts
frontend\src\app\features\admin\customers\admin-customers.ts
frontend\src\app\features\admin\dashboard\admin-dashboard.ts
frontend\src\app\features\admin\inventory\admin-inventory.ts
frontend\src\app\features\admin\login\admin-login.ts
frontend\src\app\features\admin\messages\admin-messages.ts
frontend\src\app\features\admin\orders\admin-order-detail.ts
frontend\src\app\features\admin\orders\admin-orders.ts
frontend\src\app\features\admin\pages\admin-pages.ts
frontend\src\app\features\admin\placeholder\admin-placeholder.ts
frontend\src\app\features\admin\products\admin-categories.ts
frontend\src\app\features\admin\products\admin-product-form.ts
frontend\src\app\features\admin\products\admin-products.ts
frontend\src\app\features\admin\reports\admin-reports.ts
frontend\src\app\features\admin\returns\admin-returns.ts
frontend\src\app\features\admin\reviews\admin-reviews.ts
frontend\src\app\features\admin\settings\admin-settings.ts
frontend\src\app\features\admin\shared\admin-format.ts
frontend\src\app\features\admin\shared\admin-tabs.ts
frontend\src\app\features\admin\shared\confirm-dialog.ts
frontend\src\app\features\admin\shared\page-header.ts
frontend\src\app\features\admin\shared\stat-card.ts
frontend\src\app\features\admin\shipments\admin-shipments.ts
frontend\src\app\features\admin\users\admin-users.ts
frontend\src\app\features\admin\wholesale\admin-wholesale.ts
frontend\src\app\features\auth\forgot-reset\forgot-reset.ts
frontend\src\app\features\auth\sign-in\sign-in.html
frontend\src\app\features\auth\sign-in\sign-in.ts
frontend\src\app\features\cart\cart\cart.html
frontend\src\app\features\cart\cart\cart.ts
frontend\src\app\features\cart\checkout\checkout.html
frontend\src\app\features\cart\checkout\checkout.ts
frontend\src\app\features\cart\order-failed\order-failed.html
frontend\src\app\features\cart\order-failed\order-failed.ts
frontend\src\app\features\cart\order-success\order-success.html
frontend\src\app\features\cart\order-success\order-success.ts
frontend\src\app\features\catalog\collection\collection.html
frontend\src\app\features\catalog\collection\collection.ts
frontend\src\app\features\catalog\compare\compare.ts
frontend\src\app\features\catalog\product-detail\product-detail.html
frontend\src\app\features\catalog\product-detail\product-detail.ts
frontend\src\app\features\catalog\search-results\search-results.html
frontend\src\app\features\catalog\search-results\search-results.ts
frontend\src\app\features\catalog\shop\shop.html
frontend\src\app\features\catalog\shop\shop.ts
frontend\src\app\features\content\about\about.ts
frontend\src\app\features\content\contact\contact.ts
frontend\src\app\features\content\fabric-care\fabric-care.ts
frontend\src\app\features\content\faq\faq.ts
frontend\src\app\features\content\policy\policy.ts
frontend\src\app\features\content\suit-length-guide\suit-length-guide.ts
frontend\src\app\features\content\swatch-request\swatch-request.ts
frontend\src\app\features\content\wholesale\wholesale.ts
frontend\src\app\features\home\home\home.css
frontend\src\app\features\home\home\home.html
frontend\src\app\features\home\home\home.ts
frontend\src\app\features\system\maintenance\maintenance.ts
frontend\src\app\features\system\not-found\not-found.ts
frontend\src\app\features\system\server-error\server-error.ts
frontend\src\app\features\system\styleguide\styleguide.html
frontend\src\app\features\system\styleguide\styleguide.ts
frontend\src\app\features\tracking\track-order\track-order.ts
frontend\src\app\layouts\account-layout\account-layout.ts
frontend\src\app\layouts\admin-layout\admin-layout.ts
frontend\src\app\layouts\store-layout\store-layout.html
frontend\src\app\layouts\store-layout\store-layout.ts
frontend\src\app\shared\components\announcement-bar\announcement-bar.html
frontend\src\app\shared\components\announcement-bar\announcement-bar.ts
frontend\src\app\shared\components\bottom-tab-bar\bottom-tab-bar.html
frontend\src\app\shared\components\bottom-tab-bar\bottom-tab-bar.ts
frontend\src\app\shared\components\brand-logo\brand-logo.component.ts
frontend\src\app\shared\components\brand-logo\brand-logo.css
frontend\src\app\shared\components\brand-logo\brand-logo.html
frontend\src\app\shared\components\brand-logo\brand-logo.ts
frontend\src\app\shared\components\breadcrumb\breadcrumb.html
frontend\src\app\shared\components\breadcrumb\breadcrumb.ts
frontend\src\app\shared\components\color-swatches\color-swatches.html
frontend\src\app\shared\components\color-swatches\color-swatches.ts
frontend\src\app\shared\components\empty-state\empty-state.html
frontend\src\app\shared\components\empty-state\empty-state.ts
frontend\src\app\shared\components\footer\footer.html
frontend\src\app\shared\components\footer\footer.ts
frontend\src\app\shared\components\header\header.html
frontend\src\app\shared\components\header\header.ts
frontend\src\app\shared\components\mega-menu\mega-menu.html
frontend\src\app\shared\components\mega-menu\mega-menu.ts
frontend\src\app\shared\components\mobile-drawer\mobile-drawer.html
frontend\src\app\shared\components\mobile-drawer\mobile-drawer.ts
frontend\src\app\shared\components\modal\modal.html
frontend\src\app\shared\components\modal\modal.ts
frontend\src\app\shared\components\price\price.ts
frontend\src\app\shared\components\product-card\product-card.html
frontend\src\app\shared\components\product-card\product-card.ts
frontend\src\app\shared\components\product-listing\product-listing.html
frontend\src\app\shared\components\product-listing\product-listing.ts
frontend\src\app\shared\components\quantity-stepper\quantity-stepper.html
frontend\src\app\shared\components\quantity-stepper\quantity-stepper.ts
frontend\src\app\shared\components\select\select.ts
frontend\src\app\shared\components\skeleton\skeleton.ts
frontend\src\app\shared\components\status-chip\status-chip.ts
frontend\src\app\shared\components\toast\toast.html
frontend\src\app\shared\components\toast\toast.ts
frontend\src\app\shared\components\whatsapp-button\whatsapp-button.html
frontend\src\app\shared\components\whatsapp-button\whatsapp-button.ts
frontend\src\app\shared\components\wishlist-button\wishlist-button.ts
frontend\src\app\shared\pipes\rs-currency.ts
```


## 7. Backend file tree (app, routes, database, tests)
```
backend\app\Http\Controllers\Controller.php
backend\app\Http\Controllers\Api\AddressController.php
backend\app\Http\Controllers\Api\AuthController.php
backend\app\Http\Controllers\Api\BannerController.php
backend\app\Http\Controllers\Api\CategoryController.php
backend\app\Http\Controllers\Api\ColorController.php
backend\app\Http\Controllers\Api\FormController.php
backend\app\Http\Controllers\Api\OrderController.php
backend\app\Http\Controllers\Api\PageController.php
backend\app\Http\Controllers\Api\ProductController.php
backend\app\Http\Controllers\Api\SearchController.php
backend\app\Http\Controllers\Api\SettingController.php
backend\app\Http\Controllers\Api\TrackingController.php
backend\app\Http\Controllers\Api\WishlistController.php
backend\app\Http\Resources\CategoryResource.php
backend\app\Http\Resources\OrderResource.php
backend\app\Http\Resources\ProductResource.php
backend\app\Http\Resources\VariantResource.php
backend\app\Models\Address.php
backend\app\Models\Banner.php
backend\app\Models\Category.php
backend\app\Models\Color.php
backend\app\Models\ContactMessage.php
backend\app\Models\NewsletterSubscriber.php
backend\app\Models\Order.php
backend\app\Models\OrderItem.php
backend\app\Models\OrderStatusHistory.php
backend\app\Models\Page.php
backend\app\Models\Payment.php
backend\app\Models\Product.php
backend\app\Models\ProductImage.php
backend\app\Models\ProductVariant.php
backend\app\Models\Setting.php
backend\app\Models\Shipment.php
backend\app\Models\StockNotification.php
backend\app\Models\StockReservation.php
backend\app\Models\Subcategory.php
backend\app\Models\SwatchRequest.php
backend\app\Models\User.php
backend\app\Models\VariantStock.php
backend\app\Models\Warehouse.php
backend\app\Models\WholesaleInquiry.php
backend\app\Providers\AppServiceProvider.php
backend\app\Services\OrderService.php
backend\app\Support\Phone.php
backend\routes\api.php
backend\routes\console.php
backend\routes\web.php
backend\database\.gitignore
backend\database\factories\UserFactory.php
backend\database\migrations\0001_01_01_000000_create_users_table.php
backend\database\migrations\0001_01_01_000001_create_cache_table.php
backend\database\migrations\0001_01_01_000002_create_jobs_table.php
backend\database\migrations\2026_12_05_121020_create_permission_tables.php
backend\database\migrations\2026_12_05_121020_create_personal_access_tokens_table.php
backend\database\migrations\2026_12_05_130001_add_shop_fields_to_users_table.php
backend\database\migrations\2026_12_05_130002_create_addresses_table.php
backend\database\migrations\2026_12_05_130003_create_categories_table.php
backend\database\migrations\2026_12_05_130004_create_colors_table.php
backend\database\migrations\2026_12_05_130005_create_products_table.php
backend\database\migrations\2026_12_05_130006_create_inventory_tables.php
backend\database\migrations\2026_12_05_130007_create_coupons_tables.php
backend\database\migrations\2026_12_05_130008_create_cart_and_wishlist_tables.php
backend\database\migrations\2026_12_05_130009_create_orders_tables.php
backend\database\migrations\2026_12_05_130010_create_payments_and_shipments_tables.php
backend\database\migrations\2026_12_05_130011_link_stock_reservations_to_orders.php
backend\database\migrations\2026_12_05_130012_create_after_sales_tables.php
backend\database\migrations\2026_12_05_130013_create_content_and_form_tables.php
backend\database\migrations\2026_12_05_130014_create_settings_audit_and_notification_tables.php
backend\database\seeders\AdminUserSeeder.php
backend\database\seeders\CatalogSeeder.php
backend\database\seeders\DatabaseSeeder.php
backend\database\seeders\PageSeeder.php
backend\database\seeders\RolesAndPermissionsSeeder.php
backend\database\seeders\SettingsSeeder.php
backend\tests\TestCase.php
backend\tests\Feature\ExampleTest.php
backend\tests\Unit\ExampleTest.php
```


## 8. composer.json (require)
```
require:
  php ^8.3
  laravel/framework ^13.17
  laravel/sanctum ^4.0
  laravel/tinker ^3.0
  spatie/laravel-permission *
require-dev:
  fakerphp/faker ^1.23
  laravel/pail ^1.2.5
  laravel/pao ^1.0.6
  laravel/pint ^1.27
  mockery/mockery ^1.6
  nunomaduro/collision ^8.6
  phpunit/phpunit ^12.5.12
```


## 9. .env KEYS only (values hidden)
```
APP_NAME
APP_ENV
APP_KEY
APP_DEBUG
APP_URL
APP_LOCALE
APP_FALLBACK_LOCALE
APP_FAKER_LOCALE
APP_MAINTENANCE_DRIVER
BCRYPT_ROUNDS
LOG_CHANNEL
LOG_STACK
LOG_DEPRECATIONS_CHANNEL
LOG_LEVEL
DB_CONNECTION
DB_HOST
DB_PORT
DB_DATABASE
DB_USERNAME
DB_PASSWORD
SESSION_DRIVER
SESSION_LIFETIME
SESSION_ENCRYPT
SESSION_PATH
SESSION_DOMAIN
BROADCAST_CONNECTION
FILESYSTEM_DISK
QUEUE_CONNECTION
CACHE_STORE
MEMCACHED_HOST
REDIS_CLIENT
REDIS_HOST
REDIS_PASSWORD
REDIS_PORT
MAIL_MAILER
MAIL_SCHEME
MAIL_HOST
MAIL_PORT
MAIL_USERNAME
MAIL_PASSWORD
MAIL_FROM_ADDRESS
MAIL_FROM_NAME
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
AWS_DEFAULT_REGION
AWS_BUCKET
AWS_USE_PATH_STYLE_ENDPOINT
VITE_APP_NAME
SEED_ADMIN_EMAIL
SEED_ADMIN_PASSWORD
```


## 14. docs folder
```
build-log.txt  9.7 KB
CONTEXT.txt  29.3 KB
FRONTEND_CONTEXT.md  3.6 KB
HH_CONTEXT_FOR_CLAUDE.md  60.9 KB
PROJECT_CONTEXT.md  21.4 KB
RESPONSIVE_AUDIT.txt  9.7 KB
RESPONSIVE_AUDIT_2.txt  3.5 KB
```


## 15. TODO / FIXME
```
frontend\src\app\core\config\site.ts:1 // TODO: replace the dummy contact details with the real ones before launch.
frontend\src\app\core\config\site.ts:27 // TODO: keep only the colors that are really in stock.
```


## 16. Orders migrations (orders / order_items / order_status)

### 2026_12_05_130009_create_orders_tables.php
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Order number (HH-2026-0001) concurrency-safe banane ke liye: har saal ka last number, row-lock ke saath.
        Schema::create('order_sequences', function (Blueprint $table) {
            $table->unsignedSmallInteger('year')->primary();
            $table->unsignedInteger('last_number')->default(0);
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 20)->unique();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();   // guest ho sakta hai

            // Customer + delivery address: order ke waqt ka snapshot
            $table->string('customer_name', 120);
            $table->string('customer_phone', 20)->index();
            $table->string('customer_email', 160)->nullable();
            $table->string('city', 80);
            $table->string('address_line', 255);
            $table->string('postal_code', 12)->nullable();
            $table->text('customer_notes')->nullable();

            // Paisa integer rupees mein
            $table->unsignedInteger('subtotal');
            $table->unsignedInteger('delivery_fee')->default(0);
            $table->unsignedInteger('discount_total')->default(0);
            $table->unsignedInteger('total');
            $table->foreignId('coupon_id')->nullable()->constrained()->nullOnDelete();
            $table->string('coupon_code', 40)->nullable();

            $table->string('delivery_method', 10)->default('standard');   // standard | express
            $table->string('payment_method', 20);                          // cod | ibft | easypaisa | jazzcash

            // order_status aur payment_status alag alag (plan Section 5)
            $table->string('order_status', 20)->default('pending')->index();
            $table->string('payment_status', 24)->default('unpaid')->index();

            $table->timestamp('placed_at')->nullable()->index();
            $table->timestamp('cancelled_at')->nullable();
            $table->string('cancel_reason', 255)->nullable();
            $table->timestamps();
        });

        // Order items ka snapshot: product edit hone par purane orders nahi badlte.
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('variant_id')->nullable()->constrained('product_variants')->nullOnDelete();
            $table->string('product_name', 160);
            $table->string('product_slug', 180);
            $table->string('sku', 64);
            $table->string('color_name', 60);
            $table->string('color_hex', 7);
            $table->string('length', 8)->default('suit');
            $table->unsignedSmallInteger('quantity');
            $table->unsignedInteger('unit_price');
            $table->unsignedInteger('line_total');
            $table->string('image_path')->nullable();
            $table->timestamps();
            $table->index('variant_id');
        });

        Schema::create('order_status_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('from_status', 24)->nullable();
            $table->string('to_status', 24);
            $table->string('kind', 10)->default('order');     // order | payment
            $table->string('note', 255)->nullable();
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index(['order_id', 'created_at']);
        });

        Schema::create('coupon_usages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('coupon_id')->constrained()->restrictOnDelete();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedInteger('discount_amount');
            $table->timestamps();
            $table->unique('order_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('coupon_usages');
        Schema::dropIfExists('order_status_histories');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('order_sequences');
    }
};
```

### 2026_12_05_130011_link_stock_reservations_to_orders.php
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stock_reservations', function (Blueprint $table) {
            $table->foreign('order_id')->references('id')->on('orders')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('stock_reservations', function (Blueprint $table) {
            $table->dropForeign(['order_id']);
        });
    }
};
```


## 17. Frontend files for returns and reviews (current local-mock code)

### frontend\src\app\core\services\review.ts
```ts
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface Review { orderNo: string; productSlug: string; rating: number; text: string; createdAt: string; }

// Mock: sirf customer ke apne likhe hue reviews. Koi nakli review nahi.
@Injectable({ providedIn: 'root' })
export class ReviewService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  list = signal<Review[]>(this.read());
  private read(): Review[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem('hh_reviews') ?? '[]'); } catch { return []; }
  }
  has(orderNo: string, slug: string) { return this.list().some(r => r.orderNo === orderNo && r.productSlug === slug); }
  add(orderNo: string, productSlug: string, rating: number, text: string) {
    const l = [...this.list(), { orderNo, productSlug, rating, text, createdAt: new Date().toISOString() }];
    this.list.set(l);
    if (this.browser) localStorage.setItem('hh_reviews', JSON.stringify(l));
  }
}
```

### frontend\src\app\features\account\return-request\return-request.ts
```ts
import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order';
import { ToastService } from '../../../core/services/toast';

const WINDOW_DAYS = 7;

@Component({
  selector: 'app-return-request',
  imports: [RouterLink],
  template: `
<div class="flex flex-col gap-gutter-xl">
  <div class="flex flex-col gap-gutter-xs">
    <a [routerLink]="['/account/orders', no]" class="font-label text-label-md text-light-secondary hover:underline flex items-center gap-1">
      <span class="material-symbols-outlined text-title-md">arrow_back</span>
      <span>Back to Order #{{ no }}</span>
    </a>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">Return &amp; Exchange Request</h1>
  </div>

  <div class="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start">
    <div class="xl:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-md">
      <span class="font-label text-label-sm uppercase text-light-secondary">7-Day Exchange Policy</span>
      <h2 class="font-headline text-headline-md text-light-on-surface">Simple, honest exchanges</h2>
      <ul class="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant">
        <li>&bull; Eligible within 7 days of delivery.</li>
        <li>&bull; Fabric must be uncut, unopened, and unwashed in its original linen wrapping.</li>
        <li>&bull; Refunds are issued via Bank Transfer (IBFT), Easypaisa, or JazzCash within 3 working days.</li>
      </ul>
    </div>

    <div class="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-md">
      @if (!order()) {
        <p class="font-body text-body-md">We could not find this order.</p>
      } @else if (order()!.returnRequest) {
        <p class="font-body text-body-md">A request for this order was already sent. We will contact you on WhatsApp.</p>
      } @else if (order()!.status !== 'delivered') {
        <p class="font-body text-body-md">This option appears once your order is delivered.</p>
      } @else if (expired()) {
        <p class="font-body text-body-md">The 7-day exchange window for this order has ended. Please contact us on WhatsApp for help.</p>
      } @else {
        <form (submit)="submit($event, f)" #f class="flex flex-col gap-gutter-md">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label class="flex flex-col gap-1">
              <span class="font-label text-body-sm text-light-on-surface">Order Number</span>
              <input type="text" readonly [value]="no" class="min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface-container-low font-body text-body-md tabular-nums">
            </label>
            <label class="flex flex-col gap-1">
              <span class="font-label text-body-sm text-light-on-surface">Request Type</span>
              <select name="type" class="min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md">
                <option value="exchange|another shade">Exchange for another shade</option>
                <option value="exchange|another fabric">Exchange for another fabric</option>
                <option value="return|refund">Return for refund (IBFT / Easypaisa / JazzCash)</option>
              </select>
            </label>
          </div>

          <label class="flex flex-col gap-1">
            <span class="font-label text-body-sm text-light-on-surface">Reason</span>
            <select name="reason" required class="min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md">
              <option value="">Select a reason</option>
              <option>Prefer a different shade</option>
              <option>Ordered wrong suit length</option>
              <option>Received wrong item</option>
              <option>Weaving defect</option>
            </select>
          </label>

          <label class="flex flex-col gap-1">
            <span class="font-label text-body-sm text-light-on-surface">Details &amp; Preferred Replacement</span>
            <textarea name="note" rows="4" placeholder="e.g. Exchange Fantasy Latha Cream for Navy..." class="p-gutter-md rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md"></textarea>
          </label>

          <label class="flex items-center gap-gutter-xs">
            <input type="checkbox" name="confirm" required class="rounded-sm border-light-outline text-light-primary focus:ring-0">
            <span class="font-body text-body-sm text-light-on-surface-variant">I confirm the fabric is uncut, unopened, and unwashed.</span>
          </label>

          <button type="submit" class="self-start min-h-[48px] px-gutter-xl rounded-sm bg-light-primary text-light-on-primary border border-taupe-gold/70 font-label text-label-lg hover:bg-light-primary-container">
            Submit Request
          </button>
        </form>
      }
    </div>
  </div>
</div>
  `,
})
export class ReturnRequest {
  private orders = inject(OrderService);
  private toast = inject(ToastService);
  private router = inject(Router);
  no = inject(ActivatedRoute).snapshot.paramMap.get('no') ?? '';

  order = computed(() => this.orders.orders().find(o => o.orderNo === this.no) ?? null);
  expired = computed(() => {
    const d = this.order()?.deliveredAt;
    return !!d && Date.now() - new Date(d).getTime() > WINDOW_DAYS * 86400000;
  });

  submit(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    const [type, kind] = String(d.get('type')).split('|');
    const extra = String(d.get('note') ?? '').trim();
    const note = (kind ? 'Preferred: ' + kind + (extra ? '. ' : '') : '') + extra;
    this.orders.patch(this.no, {
      returnRequest: {
        type: type as 'exchange' | 'return',
        reason: String(d.get('reason')),
        note,
        createdAt: new Date().toISOString(),
      },
    });
    this.toast.success('Request sent. We will contact you shortly.');
    this.router.navigate(['/account/orders', this.no]);
  }
}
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
