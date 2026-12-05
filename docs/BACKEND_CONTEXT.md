# HH Fabrics: Backend Handoff (Laravel)

Naye chat mein ye file, `HH_Fabrics_Complete_Project_Plan_V2.pdf` aur (agar chahiye) `docs\FRONTEND_CONTEXT.md` attach karein. Pehla message: "Backend handoff padho aur Next steps se kaam shuru karo."

## Project
- Pakistani men's unstitched fabric e-commerce. Angular (frontend) + Laravel (backend) + MySQL. 52 page templates (32 customer + 20 admin).
- Root: `D:\Working_Data\Projects\HH_Fabrics`. Backend: `...\backend`. Frontend: `...\frontend`. Git branch: `main`. Docs: `...\docs`.
- Laravel migrations = schema ka source of truth (`backend\database\migrations`). Top-level `database\` sirf docs/ERD.
- API: `/api/v1`, Sanctum auth, Spatie Permission roles. Paisa integer rupees mein.

## Status (plan ke B-phases ke hisaab se)
- B0-B8 (customer side): done. Database, models, seeders; catalog/search/banners/pages/settings public APIs; register/login/forgot-reset/profile/addresses/wishlist; guest+login orders, tracking, cancel; coupons; payment proof upload + verify/reject; returns (7-day rule) aur reviews (verified buyer + moderation); public forms (contact, wholesale, swatch, newsletter, stock notify).
- B9 (admin APIs): sirf shuru. Done: payments verify, B9.1 = admin session (login/me/logout), staff, roles (commit 7304ef8 "Backend B9.1: admin session, staff and roles APIs").
- B10 (email/WhatsApp, queues, API docs): shuru nahi hua.
- Tests: 43 pass (165 assertions) at last run. Test files: AdminStaffTest, AfterSalesTest, PaymentsAndCouponsTest, ExampleTest (Feature + Unit).
- Andaza (previous chat ka): backend ~60%. Is file ke neeche "Auto status" mein asli routes/commits hain, unhe asal maanein.

## Next steps (is order mein)
1. B9 slice 2: admin Orders + Shipments (list/filter, order detail, status change + history, courier/tracking number, shipment status).
2. B9 slice 3: Products, variants, categories, colors, image upload CRUD.
3. B9 slice 4: Inventory (stock movements ledger, adjustments, warehouses, low stock).
4. B9 slice 5: Customers, returns approve/reject, review moderation, coupons CRUD, banners (hero image), pages, wholesale/messages, settings, reports, activity/audit logs, dashboard.
5. B10: email + WhatsApp notifications (queued), rate limits, API docs.
6. Phir frontend ko mock se asli API par lagana (feature by feature), phir E2E/security/performance testing, staging, deploy.
- Frontend admin: login + layout + kuch pages (orders list/detail wagaira) mock data par bane hain (VERIFY: `docs\FRONTEND_CONTEXT.md` aur `frontend\src\app\features\admin`). Har backend slice ke baad us page ko API se jodna hai.

## Database (maujooda tables, migrations se)
- orders (order_number unique, user_id nullable, customer snapshot, subtotal/delivery_fee/discount_total/total, coupon_id/coupon_code, delivery_method, payment_method, order_status, payment_status, placed_at, cancelled_at, cancel_reason, delivered_at), order_sequences (year, last_number: HH-2026-0001 concurrency-safe), order_items (snapshot: name, slug, sku, color, length, qty, unit_price, line_total, image_path), order_status_histories (kind = order | payment, changed_by), coupon_usages.
- payments (method, amount, status, reference, verified_by/at, notes), payment_proofs (private storage), shipments (courier, tracking_number, tracking_url, status, shipping_cost, shipped_at, delivered_at), shipment_events.
- settings (key/value/type/group), audit_logs (user_id, action, auditable, old/new values, ip, user agent), notifications.
- Models: Address, Banner, Category, Color, ContactMessage, Coupon, NewsletterSubscriber, Order, OrderItem, OrderStatusHistory, Page, Payment, PaymentProof, Product, ProductImage, ProductVariant, ReturnRequest, ReturnRequestItem, Review, Setting, Shipment, StockNotification, StockReservation, Subcategory, SwatchRequest, User, VariantStock, Warehouse, WholesaleInquiry.
- Stock: `variant_stocks` (variant + warehouse, quantity_suits), `stock_movements` (ledger: type sale/return/..., quantity_change, quantity_after, reason, reference_type/id, user_id), `stock_reservations`.
- NOTE: Shipment model mein `shipment_events` ka model abhi nahi (VERIFY).

## Business rules (plan V2 + code)
- Base unit = 1 suit (4.5 m). Double = 9 m = 2x price. Lines ek hi variant+length ki merge hoti hain.
- Delivery: standard Rs. 250, express Rs. 450, free standard above Rs. 6,000 (config `shop.*`). Fee coupon se pehle wale subtotal par. OWNER SE CONFIRM: free delivery express par lagti hai ya nahi; stock reservation expiry.
- Server hi price, coupon, delivery fee, stock tay karta hai (client par bharosa nahi). Order = DB transaction + row lock (stock rows variant_id order mein lock, deadlock se bachne ke liye).
- order_status aur payment_status alag. Manual payments (IBFT/Easypaisa/JazzCash): proof/reference + staff verification; screenshot upload se kabhi "paid" nahi.
- Cancel sirf pehle: order_status in pending/confirmed/packed. Cancel par stock wapas (ledger entry type `return`) aur coupon usage free.
- order_status values: pending, confirmed, processing, packed, shipped, out_for_delivery, delivered, completed, returned, cancelled.
- Frontend ke 4 steps (`Order::frontendStatus()`): confirmed/processing/packed -> confirmed; shipped/out_for_delivery -> shipped; delivered/completed/returned -> delivered; cancelled; baqi placed.
- Returns: delivery se 7 din, uncut fabric. Reviews: sirf verified delivered purchase, admin moderation ke baad public. Koi nakli review nahi. Composition supplier confirm na kare to "To be confirmed".
- Sensitive admin kaam (payment verify, stock adjust, role change, refund) audit_logs mein jayen.
- Last super admin demote/deactivate nahi ho sakta: API 422 + validation error on `role` (test isi ke mutabiq).
- Guest tracking: order number + phone, limited info; public endpoints rate-limited.

## Working rules (user ke saath)
- User Windows PowerShell 5.1 use karta hai. Har kaam PowerShell script mein do jo khud files likhe/edit kare. Ek waqt mein ek step.
- `else` / `elseif` hamesha `}` ke saath ek hi line par (nayi line par paste mein toot jata hai). Script mein `return` na rakho. `Select-String -Recurse` nahi chalta (`Get-ChildItem -Recurse | Select-String`). `[System.IO.Path]::GetRelativePath` nahi chalta.
- Edit se pehle pattern check karo, na mile to file mat chhoona. Backup folder pehle (`..\_backup_*`). Files UTF-8 BOM ke baghair likho (`New-Object System.Text.UTF8Encoding($false)`).
- Har slice: code likho, `php artisan test --no-ansi` chalao, exit code 0 par hi `git commit` (message ke saath "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"). Fail ho to `storage\logs\laravel.log` ka tail dikhao.
- Chat Roman Urdu mein, jawab chhote. Pehle code padho (read-only dump), phir likho.
- Is chat/dump ka pehla kaam (slice 2 se pehle): `app\Models\Order*.php`, `OrderService`, `OrderController`, `OrderResource`, `routes\api.php`, `frontend\src\app\core\services\admin-orders.ts` aur `features\admin\orders\*.ts` dekhna taake API ki shape frontend ke fields se match kare.
---
# Auto status (generated 2026-12-05 15:00)

## git log (last 15)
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

## git status (uncommitted)
    ?? docs/BACKEND_CONTEXT.md

## API routes (/api/v1)
      GET|HEAD  api/v1/addresses ........................................... Api\AddressController@index
      POST      api/v1/addresses ........................................... Api\AddressController@store
      PUT       api/v1/addresses/{id} ..................................... Api\AddressController@update
      DELETE    api/v1/addresses/{id} .................................... Api\AddressController@destroy
      POST      api/v1/addresses/{id}/default ........................ Api\AddressController@makeDefault
      POST      api/v1/admin/login ....................................... Api\AuthController@adminLogin
      POST      api/v1/admin/logout ................................. Api\Admin\SessionController@logout
      GET|HEAD  api/v1/admin/me ......................................... Api\Admin\SessionController@me
      GET|HEAD  api/v1/admin/payments ................................ Api\Admin\PaymentController@index
      GET|HEAD  api/v1/admin/payments/{payment}/proofs/{proof} ....... Api\Admin\PaymentController@proof
      POST      api/v1/admin/payments/{payment}/reject .............. Api\Admin\PaymentController@reject
      POST      api/v1/admin/payments/{payment}/verify .............. Api\Admin\PaymentController@verify
      GET|HEAD  api/v1/admin/roles ...................................... Api\Admin\RoleController@index
      GET|HEAD  api/v1/admin/staff ..................................... Api\Admin\StaffController@index
      POST      api/v1/admin/staff ..................................... Api\Admin\StaffController@store
      PUT       api/v1/admin/staff/{id} ............................... Api\Admin\StaffController@update
      POST      api/v1/admin/staff/{id}/active ..................... Api\Admin\StaffController@setActive
      GET|HEAD  api/v1/banners .............................................. Api\BannerController@index
      GET|HEAD  api/v1/categories ......................................... Api\CategoryController@index
      GET|HEAD  api/v1/colors ................................................ Api\ColorController@index
      POST      api/v1/contact .............................................. Api\FormController@contact
      POST      api/v1/coupons/validate ..................................... Api\CouponController@check
      POST      api/v1/forgot-password ....................................... Api\AuthController@forgot
      POST      api/v1/login .................................................. Api\AuthController@login
      POST      api/v1/logout ................................................ Api\AuthController@logout
      GET|HEAD  api/v1/me ........................................................ Api\AuthController@me
      POST      api/v1/newsletter ........................................ Api\FormController@newsletter
      POST      api/v1/orders ................................................ Api\OrderController@store
      GET|HEAD  api/v1/orders ................................................ Api\OrderController@index
      GET|HEAD  api/v1/orders/{no} ............................................ Api\OrderController@show
      POST      api/v1/orders/{no}/cancel ................................... Api\OrderController@cancel
      POST      api/v1/orders/{no}/payment-proof ...................... Api\PaymentProofController@store
      POST      api/v1/orders/{no}/return ................................... Api\ReturnController@store
      GET|HEAD  api/v1/pages/{slug} ............................................ Api\PageController@show
      PUT       api/v1/password ...................................... Api\AuthController@changePassword
      GET|HEAD  api/v1/products ............................................ Api\ProductController@index
      GET|HEAD  api/v1/products/{slug} ...................................... Api\ProductController@show
      GET|HEAD  api/v1/products/{slug}/reviews ......................... Api\ReviewController@forProduct
      PUT       api/v1/profile ........................................ Api\AuthController@updateProfile
      POST      api/v1/register ............................................ Api\AuthController@register
      POST      api/v1/reset-password ......................................... Api\AuthController@reset
      GET|HEAD  api/v1/returns .............................................. Api\ReturnController@index
      POST      api/v1/reviews .............................................. Api\ReviewController@store
      GET|HEAD  api/v1/reviews/mine .......................................... Api\ReviewController@mine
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
                                                                                     Showing [54] routes

## migrations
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

## controllers
    app\Http\Controllers\Api\AddressController.php
    app\Http\Controllers\Api\Admin\PaymentController.php
    app\Http\Controllers\Api\Admin\RoleController.php
    app\Http\Controllers\Api\Admin\SessionController.php
    app\Http\Controllers\Api\Admin\StaffController.php
    app\Http\Controllers\Api\AuthController.php
    app\Http\Controllers\Api\BannerController.php
    app\Http\Controllers\Api\CategoryController.php
    app\Http\Controllers\Api\ColorController.php
    app\Http\Controllers\Api\CouponController.php
    app\Http\Controllers\Api\FormController.php
    app\Http\Controllers\Api\OrderController.php
    app\Http\Controllers\Api\PageController.php
    app\Http\Controllers\Api\PaymentProofController.php
    app\Http\Controllers\Api\ProductController.php
    app\Http\Controllers\Api\ReturnController.php
    app\Http\Controllers\Api\ReviewController.php
    app\Http\Controllers\Api\SearchController.php
    app\Http\Controllers\Api\SettingController.php
    app\Http\Controllers\Api\TrackingController.php
    app\Http\Controllers\Api\WishlistController.php
    app\Http\Controllers\Controller.php

## services / resources / tests
    app\Services\AfterSalesService.php
    app\Services\CouponService.php
    app\Services\OrderService.php
    app\Services\PaymentService.php
    app\Http\Resources\CategoryResource.php
    app\Http\Resources\OrderResource.php
    app\Http\Resources\ProductResource.php
    app\Http\Resources\ReturnRequestResource.php
    app\Http\Resources\VariantResource.php
    tests\Feature\AdminStaffTest.php
    tests\Feature\AfterSalesTest.php
    tests\Feature\ExampleTest.php
    tests\Feature\PaymentsAndCouponsTest.php

## frontend admin pages (folder listing)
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

## UPDATE (2026-12-05 18:34): B9.2 files likhi hain (AdminOrderService, Admin\OrderController, Admin\ShipmentController, AdminOrderResource, Support\Audit, tests\Feature\AdminOrdersTest) lekin COMMIT NAHI HUA: tests fail hain. Pehle php artisan test chala ke fail theek karo, phir commit, phir slice 3.
