# HH Fabrics: Full Context (auto-generated)

Generated: 2026-12-07 16:08. Ye repo ki asli halat hai (kisi purani file par bharosa nahi). MySQL chal raha tha: True
```
branch: main

--- status ---

--- last 30 commits ---
ab61766 Frontend F4b: admin messages and wholesale, public forms and homepage hero use the live API
028fd4b Frontend F4a: admin banners (image upload) and pages use the live API
6e82178 Frontend F3: admin returns, reviews and coupons use the live API
71963e6 Frontend F2: admin inventory and warehouses use the live API
b74c4ae Frontend F1: admin dashboard, customers and reports use the live API
3258d5c Backend B9 slice 5b-3: admin settings, roles CRUD and activity logs API
1367c24 Backend B9 slice 5b-2: admin banners, pages, wholesale and messages API
7e9a91c Backend B9 slice 5b-1: admin customers, dashboard and reports API
6a9a918 Backend B9 slice 5a: admin returns, review moderation and coupons API
c808e90 Stop tracking context dump files
6d4cfcb Backend B9 slice 4: admin inventory API (stock, ledger, adjust, transfer, warehouses), inactive staff token check, test DB guard
d90ac26 Backend B9 slice 3: admin catalog API (products, variants, images, categories, colors) with tests
6136ca9 Frontend: admin orders and shipments on real API
b13697e WIP: admin login on real API
40c5aef Frontend: addresses, wishlist, returns, reviews on real API
d0383a2 WIP: addresses, wishlist, admin orders slice
7304ef8 Backend B9.1: admin session, staff and roles APIs
15bf1e1 Backend: verify payment proofs are real images
f057c5c Backend: register coupon and payment routes, accept couponCode on checkout
474a086 Backend: returns, reviews, coupons, payment proofs and staff verification, with tests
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
```
```
PHP 8.5.9 (cli) (built: Jul 28 2026 13:21:17) (NTS Visual C++ 2022 x64)
Laravel Framework 13.45.0
composer.json require: "php": "^8.3", "laravel/framework": "^13.17", "laravel/sanctum": "^4.0", "spatie/laravel-permission": "*"
node v24.16.0
angular core: "@angular/core": "^22.3.0",
```
```
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000
DB_CONNECTION=mysql
DB_DATABASE=hh_fabrics
MAIL_MAILER=log
MAIL_HOST=127.0.0.1
MAIL_FROM_ADDRESS="hello@example.com"
QUEUE_CONNECTION=database
SESSION_DRIVER=file
CACHE_STORE=file
FILESYSTEM_DISK=local

sab keys (values nahi): APP_NAME, APP_ENV, APP_KEY, APP_DEBUG, APP_URL, APP_LOCALE, APP_FALLBACK_LOCALE, APP_FAKER_LOCALE, APP_MAINTENANCE_DRIVER, BCRYPT_ROUNDS, LOG_CHANNEL, LOG_STACK, LOG_DEPRECATIONS_CHANNEL, LOG_LEVEL, DB_CONNECTION, DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD, SESSION_DRIVER, SESSION_LIFETIME, SESSION_ENCRYPT, SESSION_PATH, SESSION_DOMAIN, BROADCAST_CONNECTION, FILESYSTEM_DISK, QUEUE_CONNECTION, CACHE_STORE, MEMCACHED_HOST, REDIS_CLIENT, REDIS_HOST, REDIS_PASSWORD, REDIS_PORT, MAIL_MAILER, MAIL_SCHEME, MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD, MAIL_FROM_ADDRESS, MAIL_FROM_NAME, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_DEFAULT_REGION, AWS_BUCKET, AWS_USE_PATH_STYLE_ENDPOINT, VITE_APP_NAME, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD
```
Total routes: 122
```
  GET|HEAD  api/v1/addresses ........................................................................ Api\AddressController@index
  POST      api/v1/addresses ........................................................................ Api\AddressController@store
  PUT       api/v1/addresses/{id} .................................................................. Api\AddressController@update
  DELETE    api/v1/addresses/{id} ................................................................. Api\AddressController@destroy
  POST      api/v1/addresses/{id}/default ..................................................... Api\AddressController@makeDefault
  GET|HEAD  api/v1/admin/activity-logs ....................................................... Api\Admin\ActivityController@index
  GET|HEAD  api/v1/admin/banners ............................................................ Api\Admin\ContentController@banners
  POST      api/v1/admin/banners ........................................................ Api\Admin\ContentController@storeBanner
  POST      api/v1/admin/banners/{id} .................................................. Api\Admin\ContentController@updateBanner
  DELETE    api/v1/admin/banners/{id} ................................................. Api\Admin\ContentController@destroyBanner
  POST      api/v1/admin/banners/{id}/active ........................................ Api\Admin\ContentController@setBannerActive
  POST      api/v1/admin/banners/{id}/move ............................................... Api\Admin\ContentController@moveBanner
  GET|HEAD  api/v1/admin/catalog/meta .......................................................... Api\Admin\CatalogController@meta
  POST      api/v1/admin/categories ................................................... Api\Admin\CatalogController@storeCategory
  PUT       api/v1/admin/categories/{id} ............................................. Api\Admin\CatalogController@updateCategory
  DELETE    api/v1/admin/categories/{id} ............................................ Api\Admin\CatalogController@destroyCategory
  POST      api/v1/admin/colors .......................................................... Api\Admin\CatalogController@storeColor
  PUT       api/v1/admin/colors/{id} .................................................... Api\Admin\CatalogController@updateColor
  DELETE    api/v1/admin/colors/{id} ................................................... Api\Admin\CatalogController@destroyColor
  GET|HEAD  api/v1/admin/coupons ............................................................... Api\Admin\CouponController@index
  POST      api/v1/admin/coupons ............................................................... Api\Admin\CouponController@store
  DELETE    api/v1/admin/coupons/{id} ........................................................ Api\Admin\CouponController@destroy
  POST      api/v1/admin/coupons/{id}/active ............................................... Api\Admin\CouponController@setActive
  GET|HEAD  api/v1/admin/customers ........................................................... Api\Admin\CustomerController@index
  GET|HEAD  api/v1/admin/customers/{id} ....................................................... Api\Admin\CustomerController@show
  POST      api/v1/admin/customers/{id}/block ................................................ Api\Admin\CustomerController@block
  GET|HEAD  api/v1/admin/dashboard ....................................................... Api\Admin\InsightsController@dashboard
  DELETE    api/v1/admin/images/{id} ................................................... Api\Admin\VariantController@destroyImage
  GET|HEAD  api/v1/admin/inventory .......................................................... Api\Admin\InventoryController@index
  POST      api/v1/admin/inventory/adjust .................................................. Api\Admin\InventoryController@adjust
  GET|HEAD  api/v1/admin/inventory/low-stock ............................................. Api\Admin\InventoryController@lowStock
  GET|HEAD  api/v1/admin/inventory/movements ............................................ Api\Admin\InventoryController@movements
  POST      api/v1/admin/inventory/transfer .............................................. Api\Admin\InventoryController@transfer
  POST      api/v1/admin/login .................................................................... Api\AuthController@adminLogin
  POST      api/v1/admin/logout .............................................................. Api\Admin\SessionController@logout
  GET|HEAD  api/v1/admin/me ...................................................................... Api\Admin\SessionController@me
  GET|HEAD  api/v1/admin/messages ............................................................ Api\Admin\InboxController@messages
  PATCH     api/v1/admin/messages/{kind}/{id} ........................................... Api\Admin\InboxController@updateMessage
  GET|HEAD  api/v1/admin/orders ................................................................. Api\Admin\OrderController@index
  GET|HEAD  api/v1/admin/orders/{no} ............................................................. Api\Admin\OrderController@show
  POST      api/v1/admin/orders/{no}/cancel .................................................... Api\Admin\OrderController@cancel
  PUT       api/v1/admin/orders/{no}/shipment ................................................ Api\Admin\OrderController@shipment
  POST      api/v1/admin/orders/{no}/status .................................................... Api\Admin\OrderController@status
  GET|HEAD  api/v1/admin/pages ................................................................ Api\Admin\ContentController@pages
  PUT       api/v1/admin/pages/{slug} .................................................... Api\Admin\ContentController@updatePage
  GET|HEAD  api/v1/admin/payments ............................................................. Api\Admin\PaymentController@index
  GET|HEAD  api/v1/admin/payments/{payment}/proofs/{proof} .................................... Api\Admin\PaymentController@proof
  POST      api/v1/admin/payments/{payment}/reject ........................................... Api\Admin\PaymentController@reject
  POST      api/v1/admin/payments/{payment}/verify ........................................... Api\Admin\PaymentController@verify
  GET|HEAD  api/v1/admin/products ............................................................. Api\Admin\ProductController@index
  POST      api/v1/admin/products ............................................................. Api\Admin\ProductController@store
  GET|HEAD  api/v1/admin/products/{id} ......................................................... Api\Admin\ProductController@show
  PUT       api/v1/admin/products/{id} ....................................................... Api\Admin\ProductController@update
  DELETE    api/v1/admin/products/{id} ...................................................... Api\Admin\ProductController@destroy
  POST      api/v1/admin/products/{id}/status ................................................ Api\Admin\ProductController@status
  POST      api/v1/admin/products/{id}/variants ............................................... Api\Admin\VariantController@store
  GET|HEAD  api/v1/admin/reports ........................................................... Api\Admin\InsightsController@reports
  GET|HEAD  api/v1/admin/returns ......................................................... Api\Admin\AfterSalesController@returns
  POST      api/v1/admin/returns/{id}/complete .......................................... Api\Admin\AfterSalesController@complete
  POST      api/v1/admin/returns/{id}/decide .............................................. Api\Admin\AfterSalesController@decide
  GET|HEAD  api/v1/admin/reviews ......................................................... Api\Admin\AfterSalesController@reviews
  POST      api/v1/admin/reviews/{id}/moderate .......................................... Api\Admin\AfterSalesController@moderate
  GET|HEAD  api/v1/admin/roles ................................................................... Api\Admin\RoleController@index
  POST      api/v1/admin/roles ................................................................... Api\Admin\RoleController@store
  PUT       api/v1/admin/roles/{name} ........................................................... Api\Admin\RoleController@update
  DELETE    api/v1/admin/roles/{name} .......................................................... Api\Admin\RoleController@destroy
  GET|HEAD  api/v1/admin/settings ............................................................. Api\Admin\SettingsController@show
  PUT       api/v1/admin/settings ........................................................... Api\Admin\SettingsController@update
  GET|HEAD  api/v1/admin/shipments ........................................................... Api\Admin\ShipmentController@index
  GET|HEAD  api/v1/admin/staff .................................................................. Api\Admin\StaffController@index
  POST      api/v1/admin/staff .................................................................. Api\Admin\StaffController@store
  PUT       api/v1/admin/staff/{id} ............................................................ Api\Admin\StaffController@update
  POST      api/v1/admin/staff/{id}/active .................................................. Api\Admin\StaffController@setActive
  POST      api/v1/admin/subcategories ..................................................... Api\Admin\CatalogController@storeSub
  PUT       api/v1/admin/subcategories/{id} ............................................... Api\Admin\CatalogController@updateSub
  DELETE    api/v1/admin/subcategories/{id} .............................................. Api\Admin\CatalogController@destroySub
  PUT       api/v1/admin/variants/{id} ....................................................... Api\Admin\VariantController@update
  DELETE    api/v1/admin/variants/{id} ...................................................... Api\Admin\VariantController@destroy
  POST      api/v1/admin/variants/{id}/images ................................................ Api\Admin\VariantController@upload
  POST      api/v1/admin/variants/{id}/images/order ......................................... Api\Admin\VariantController@reorder
  GET|HEAD  api/v1/admin/warehouses ......................................................... Api\Admin\WarehouseController@index
  POST      api/v1/admin/warehouses ......................................................... Api\Admin\WarehouseController@store
  POST      api/v1/admin/warehouses/{id}/active ......................................... Api\Admin\WarehouseController@setActive
  GET|HEAD  api/v1/admin/wholesale .......................................................... Api\Admin\InboxController@wholesale
  PATCH     api/v1/admin/wholesale/{id} ............................................... Api\Admin\InboxController@updateWholesale
  GET|HEAD  api/v1/banners ........................................................................... Api\BannerController@index
  GET|HEAD  api/v1/categories ...................................................................... Api\CategoryController@index
  GET|HEAD  api/v1/colors ............................................................................. Api\ColorController@index
  POST      api/v1/contact ........................................................................... Api\FormController@contact
  POST      api/v1/coupons/validate .................................................................. Api\CouponController@check
  POST      api/v1/forgot-password .................................................................... Api\AuthController@forgot
  POST      api/v1/login ............................................................................... Api\AuthController@login
  POST      api/v1/logout ............................................................................. Api\AuthController@logout
  GET|HEAD  api/v1/me ..................................................................................... Api\AuthController@me
  POST      api/v1/newsletter ..................................................................... Api\FormController@newsletter
  POST      api/v1/orders ............................................................................. Api\OrderController@store
  GET|HEAD  api/v1/orders ............................................................................. Api\OrderController@index
  GET|HEAD  api/v1/orders/{no} ......................................................................... Api\OrderController@show
  POST      api/v1/orders/{no}/cancel ................................................................ Api\OrderController@cancel
  POST      api/v1/orders/{no}/payment-proof ................................................... Api\PaymentProofController@store
  POST      api/v1/orders/{no}/return ................................................................ Api\ReturnController@store
  GET|HEAD  api/v1/pages/{slug} ......................................................................... Api\PageController@show
  PUT       api/v1/password ................................................................... Api\AuthController@changePassword
  GET|HEAD  api/v1/products ......................................................................... Api\ProductController@index
  GET|HEAD  api/v1/products/{slug} ................................................................... Api\ProductController@show
  GET|HEAD  api/v1/products/{slug}/reviews ...................................................... Api\ReviewController@forProduct
  PUT       api/v1/profile ..................................................................... Api\AuthController@updateProfile
  POST      api/v1/register ......................................................................... Api\AuthController@register
  POST      api/v1/reset-password ...................................................................... Api\AuthController@reset
  GET|HEAD  api/v1/returns ........................................................................... Api\ReturnController@index
  POST      api/v1/reviews ........................................................................... Api\ReviewController@store
  GET|HEAD  api/v1/reviews/mine ....................................................................... Api\ReviewController@mine
  GET|HEAD  api/v1/search .................................................................................. Api\SearchController
  GET|HEAD  api/v1/settings/public ......................................................... Api\SettingController@publicSettings
  POST      api/v1/stock-notify .................................................................. Api\FormController@stockNotify
  POST      api/v1/swatch-request ..................................................................... Api\FormController@swatch
  GET|HEAD  api/v1/track-order ........................................................................... Api\TrackingController
  POST      api/v1/wholesale ....................................................................... Api\FormController@wholesale
  GET|HEAD  api/v1/wishlist ........................................................................ Api\WishlistController@index
  POST      api/v1/wishlist/sync .................................................................... Api\WishlistController@sync
  PUT       api/v1/wishlist/{slug} ................................................................. Api\WishlistController@store
  DELETE    api/v1/wishlist/{slug} ............................................................... Api\WishlistController@destroy
```

Rate limit (throttle) lines in routes\api.php: 13
```
27: Route::get('products/{slug}/reviews', [\App\Http\Controllers\Api\ReviewController::class, 'forProduct'])->middleware('throttle:60,1');
34: Route::post('orders', [OrderController::class, 'store'])->middleware('throttle:10,1');
35: Route::get('track-order', TrackingController::class)->middleware('throttle:10,1');
38: Route::post('register', [AuthController::class, 'register'])->middleware('throttle:10,1');
39: Route::post('login', [AuthController::class, 'login'])->middleware('throttle:10,1');
40: Route::post('admin/login', [AuthController::class, 'adminLogin'])->middleware('throttle:10,1');
41: Route::post('forgot-password', [AuthController::class, 'forgot'])->middleware('throttle:5,1');
42: Route::post('reset-password', [AuthController::class, 'reset'])->middleware('throttle:5,1');
63: Route::post('orders/{no}/return', [\App\Http\Controllers\Api\ReturnController::class, 'store'])->middleware('throttle:10,1');
65: Route::post('reviews', [\App\Http\Controllers\Api\ReviewController::class, 'store'])->middleware('throttle:10,1');
70: Route::post('coupons/validate', [\App\Http\Controllers\Api\CouponController::class, 'check'])->middleware('throttle:20,1');
71: Route::post('orders/{no}/payment-proof', [\App\Http\Controllers\Api\PaymentProofController::class, 'store'])->middleware('throttle:10,1');
174: Route::middleware('throttle:5,1')->group(function () {
```
```
--- Controllers ---
backend\app\Http\Controllers\Controller.php
backend\app\Http\Controllers\Api\AddressController.php
backend\app\Http\Controllers\Api\AuthController.php
backend\app\Http\Controllers\Api\BannerController.php
backend\app\Http\Controllers\Api\CategoryController.php
backend\app\Http\Controllers\Api\ColorController.php
backend\app\Http\Controllers\Api\CouponController.php
backend\app\Http\Controllers\Api\FormController.php
backend\app\Http\Controllers\Api\OrderController.php
backend\app\Http\Controllers\Api\PageController.php
backend\app\Http\Controllers\Api\PaymentProofController.php
backend\app\Http\Controllers\Api\ProductController.php
backend\app\Http\Controllers\Api\ReturnController.php
backend\app\Http\Controllers\Api\ReviewController.php
backend\app\Http\Controllers\Api\SearchController.php
backend\app\Http\Controllers\Api\SettingController.php
backend\app\Http\Controllers\Api\TrackingController.php
backend\app\Http\Controllers\Api\WishlistController.php
backend\app\Http\Controllers\Api\Admin\ActivityController.php
backend\app\Http\Controllers\Api\Admin\AfterSalesController.php
backend\app\Http\Controllers\Api\Admin\CatalogController.php
backend\app\Http\Controllers\Api\Admin\ContentController.php
backend\app\Http\Controllers\Api\Admin\CouponController.php
backend\app\Http\Controllers\Api\Admin\CustomerController.php
backend\app\Http\Controllers\Api\Admin\InboxController.php
backend\app\Http\Controllers\Api\Admin\InsightsController.php
backend\app\Http\Controllers\Api\Admin\InventoryController.php
backend\app\Http\Controllers\Api\Admin\OrderController.php
backend\app\Http\Controllers\Api\Admin\PaymentController.php
backend\app\Http\Controllers\Api\Admin\ProductController.php
backend\app\Http\Controllers\Api\Admin\RoleController.php
backend\app\Http\Controllers\Api\Admin\SessionController.php
backend\app\Http\Controllers\Api\Admin\SettingsController.php
backend\app\Http\Controllers\Api\Admin\ShipmentController.php
backend\app\Http\Controllers\Api\Admin\StaffController.php
backend\app\Http\Controllers\Api\Admin\VariantController.php
backend\app\Http\Controllers\Api\Admin\WarehouseController.php

--- Services ---
backend\app\Services\AdminOrderService.php
backend\app\Services\AfterSalesService.php
backend\app\Services\CouponService.php
backend\app\Services\OrderService.php
backend\app\Services\PaymentService.php

--- Resources ---
backend\app\Http\Resources\AdminOrderResource.php
backend\app\Http\Resources\AdminProductResource.php
backend\app\Http\Resources\CategoryResource.php
backend\app\Http\Resources\OrderResource.php
backend\app\Http\Resources\ProductResource.php
backend\app\Http\Resources\ReturnRequestResource.php
backend\app\Http\Resources\VariantResource.php

--- Models ---
backend\app\Models\Address.php
backend\app\Models\Banner.php
backend\app\Models\Category.php
backend\app\Models\Color.php
backend\app\Models\ContactMessage.php
backend\app\Models\Coupon.php
backend\app\Models\NewsletterSubscriber.php
backend\app\Models\Order.php
backend\app\Models\OrderItem.php
backend\app\Models\OrderStatusHistory.php
backend\app\Models\Page.php
backend\app\Models\Payment.php
backend\app\Models\PaymentProof.php
backend\app\Models\Product.php
backend\app\Models\ProductImage.php
backend\app\Models\ProductVariant.php
backend\app\Models\ReturnRequest.php
backend\app\Models\ReturnRequestItem.php
backend\app\Models\Review.php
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

--- Support / Middleware ---
backend\app\Support\Audit.php
backend\app\Support\Phone.php
backend\app\Support\Shop.php
backend\app\Support\Slug.php
backend\app\Http\Middleware\EnsureAdminToken.php

--- Jobs / Notifications / Mail / Events / Listeners ---
(folder nahi hai)
(folder nahi hai)
(folder nahi hai)
(folder nahi hai)
(folder nahi hai)

--- Console / Commands ---
backend\app\Console\Commands\DeliverOrder.php

--- Seeders ---
backend\database\seeders\AdminUserSeeder.php
backend\database\seeders\CatalogSeeder.php
backend\database\seeders\DatabaseSeeder.php
backend\database\seeders\PageSeeder.php
backend\database\seeders\RolesAndPermissionsSeeder.php
backend\database\seeders\SettingsSeeder.php

--- Tests ---
backend\tests\DatabaseTestCase.php
backend\tests\TestCase.php
backend\tests\Feature\AdminAfterSalesCouponsTest.php
backend\tests\Feature\AdminCatalogTest.php
backend\tests\Feature\AdminContentInboxTest.php
backend\tests\Feature\AdminCustomersInsightsTest.php
backend\tests\Feature\AdminInventoryTest.php
backend\tests\Feature\AdminOrdersTest.php
backend\tests\Feature\AdminRolesLogsTest.php
backend\tests\Feature\AdminSettingsTest.php
backend\tests\Feature\AdminStaffTest.php
backend\tests\Feature\AfterSalesTest.php
backend\tests\Feature\ExampleTest.php
backend\tests\Feature\PaymentsAndCouponsTest.php
backend\tests\Unit\ExampleTest.php
```
```
0001_01_01_000000_create_users_table.php
0001_01_01_000001_create_cache_table.php
0001_01_01_000002_create_jobs_table.php
2026_12_05_121020_create_permission_tables.php
2026_12_05_121020_create_personal_access_tokens_table.php
2026_12_05_130001_add_shop_fields_to_users_table.php
2026_12_05_130002_create_addresses_table.php
2026_12_05_130003_create_categories_table.php
2026_12_05_130004_create_colors_table.php
2026_12_05_130005_create_products_table.php
2026_12_05_130006_create_inventory_tables.php
2026_12_05_130007_create_coupons_tables.php
2026_12_05_130008_create_cart_and_wishlist_tables.php
2026_12_05_130009_create_orders_tables.php
2026_12_05_130010_create_payments_and_shipments_tables.php
2026_12_05_130011_link_stock_reservations_to_orders.php
2026_12_05_130012_create_after_sales_tables.php
2026_12_05_130013_create_content_and_form_tables.php
2026_12_05_130014_create_settings_audit_and_notification_tables.php
2026_12_05_140001_add_delivered_at_to_orders_table.php
2026_12_07_110000_add_admin_fields_to_content_tables.php
2026_12_07_160000_add_label_description_to_roles.php
```
```
(koi nahi)
```
exit code: 0 (0 = sab pass)
```
  Tests:    137 passed (991 assertions)
  Duration: 30.85s
```
```
   InvalidArgumentException  Unexpected end of input.
```
```
super_admin (users: 1) => dashboard.view, orders.view, orders.manage, payments.verify, products.manage, categories.manage, inventory.view, inventory.adjust, customers.view, returns.manage, reviews.moderate, shipments.manage, coupons.manage, content.manage, inquiries.view, reports.view, audit.view, settings.manage, users.manage, customers.manage
manager (users: 0) => dashboard.view, orders.view, orders.manage, payments.verify, products.manage, categories.manage, inventory.view, inventory.adjust, customers.view, returns.manage, reviews.moderate, shipments.manage, coupons.manage, content.manage, inquiries.view, reports.view, audit.view, customers.manage
staff (users: 0) => dashboard.view, orders.view, orders.manage, inventory.view, customers.view, shipments.manage
support (users: 0) => dashboard.view, orders.view, customers.view, returns.manage, reviews.moderate, inquiries.view
customer (users: 2) => 
```
```
delivery | delivery.express_days = 1-2
delivery | delivery.express_fee = 450
delivery | delivery.free_above = 6000
delivery | delivery.free_applies_to_express = 0
delivery | delivery.standard_days = 3-5
delivery | delivery.standard_fee = 250
payments | payments.easypaisa_details = 
payments | payments.enabled = ["cod","ibft","easypaisa","jazzcash"]
payments | payments.ibft_details = 
payments | payments.jazzcash_details = 
returns | returns.window_days = 7
stock | stock.low_threshold = 5
stock | stock.reservation_minutes = 15
store | store.address = Ghousia Market, Shop No. 4, Chagla Street, Kharadar, Karachi
store | store.email = care@hhfabrics.pk
store | store.hours = Mon-Sat, 10:00 AM - 8:00 PM
store | store.name = HH Fabrics
store | store.phone = +92 307 2920092
store | store.tagline = Unstitched Suiting
store | store.whatsapp = 923072920092
```
```
[{"type":"receipt","n":10},{"type":"return","n":1},{"type":"sale","n":2}]
[{"order_status":"delivered","n":1},{"order_status":"pending","n":1}]
```

storage link (public\storage maujood): True
http = HttpClient/this.http ki lines, mock = '/mock/', 'mock' import ya useMock ki lines. http>0 aur mock=0 matlab asli API; mock>0 aur http=0 matlab abhi mock par.
```
core\services\address.ts                                               http=7   mock=6
core\services\admin-aftersales.ts                                      http=7   mock=0
core\services\admin-auth.ts                                            http=5   mock=2
core\services\admin-content-api.ts                                     http=9   mock=0
core\services\admin-coupons-api.ts                                     http=6   mock=0
core\services\admin-data.ts                                            http=0   mock=1
core\services\admin-inbox-api.ts                                       http=6   mock=0
core\services\admin-insights.ts                                        http=7   mock=1
core\services\admin-inventory.ts                                       http=9   mock=0
core\services\admin-ops.ts                                             http=0   mock=1
core\services\admin-orders.ts                                          http=8   mock=1
core\services\auth.ts                                                  http=8   mock=10
core\services\catalog.ts                                               http=5   mock=6
core\services\order.ts                                                 http=5   mock=4
core\services\review.ts                                                http=4   mock=2
core\services\wishlist.ts                                              http=4   mock=2
features\account\wishlist\wishlist.ts                                  http=2   mock=1
features\admin\products\admin-product-form.ts                          http=0   mock=1
features\admin\shared\admin-format.ts                                  http=0   mock=1
features\auth\forgot-reset\forgot-reset.ts                             http=4   mock=0
features\catalog\compare\compare.ts                                    http=2   mock=1
features\content\contact\contact.ts                                    http=3   mock=0
features\content\swatch-request\swatch-request.ts                      http=3   mock=0
features\content\wholesale\wholesale.ts                                http=3   mock=0
features\home\home\home.ts                                             http=3   mock=0
features\tracking\track-order\track-order.ts                           http=3   mock=1
```
```
core\services\address.ts:59  // ---- mock (sirf API.mockAuth = true) ----
core\services\auth.ts:16  // API.mockAuth = true  -> browser ki localStorage mein nakli login (sirf testing)
core\services\auth.ts:17  // API.mockAuth = false -> Laravel Sanctum (asli)
core\services\auth.ts:106  // ---------- MOCK (sirf mockAuth = true par) ----------
core\services\catalog.ts:7  // Backend tayyar hone par useMock = false karein.
core\services\catalog.ts:8  export const API = { useMock: true, mockOrders: false, mockAuth: false, mockCatalog: false, base: 'http://localhost:8000/api/v1' };
```
```
frontend\src\app\core\mock\admin-mock.ts
```
```
frontend\public\mock\categories.json
frontend\public\mock\products.json
```
```
banners\admin-banners.ts
coupons\admin-coupons.ts
customers\admin-customers.ts
dashboard\admin-dashboard.ts
inventory\admin-inventory.ts
login\admin-login.ts
messages\admin-messages.ts
orders\admin-order-detail.ts
orders\admin-orders.ts
pages\admin-pages.ts
placeholder\admin-placeholder.ts
products\admin-categories.ts
products\admin-product-form.ts
products\admin-products.ts
reports\admin-reports.ts
returns\admin-returns.ts
reviews\admin-reviews.ts
settings\admin-settings.ts
shared\admin-format.ts
shared\admin-tabs.ts
shared\confirm-dialog.ts
shared\page-header.ts
shared\stat-card.ts
shipments\admin-shipments.ts
users\admin-users.ts
wholesale\admin-wholesale.ts
```
```
ADMIN_CONTEXT.md  (32 KB, 2026-12-03 15:58)
BACKEND_CONTEXT.md  (18 KB, 2026-12-05 18:34)
build-log.txt  (10 KB, 2026-12-02 17:32)
BUILD_RESULT.txt  (2 KB, 2026-12-03 15:56)
CONTEXT.txt  (29 KB, 2026-12-02 17:32)
CURRENT_STATE.md  (29 KB, 2026-12-03 15:56)
FRONTEND_CONTEXT.md  (4 KB, 2026-12-03 14:40)
FULL_CONTEXT.md  (35 KB, 2026-12-05 14:17)
FULL_CONTEXT_2.md  (49 KB, 2026-12-05 14:21)
HH_CONTEXT_FOR_CLAUDE.md  (61 KB, 2026-12-03 15:58)
PROJECT_CONTEXT.md  (21 KB, 2026-12-05 12:47)
RESPONSIVE_AUDIT.txt  (10 KB, 2026-12-03 13:30)
RESPONSIVE_AUDIT_2.txt  (4 KB, 2026-12-03 13:34)
_5b2_dump.txt  (20 KB, 2026-12-07 10:30)
_5b3_dump.txt  (29 KB, 2026-12-07 15:20)
_f1_dump.txt  (79 KB, 2026-12-07 15:30)
_f2_dump.txt  (60 KB, 2026-12-07 15:40)
_f2_handoff_dump.txt  (9 KB, 2026-12-07 15:38)
_f3_dump.txt  (58 KB, 2026-12-07 15:46)
_f4b_dump.txt  (22 KB, 2026-12-07 15:58)
_f4_dump.txt  (55 KB, 2026-12-07 15:52)
_slice2_dump.txt  (51 KB, 2026-12-05 15:02)
_slice4_dump.txt  (38 KB, 2026-12-05 20:00)
_slice5b_dump.txt  (30 KB, 2026-12-07 10:17)
```
