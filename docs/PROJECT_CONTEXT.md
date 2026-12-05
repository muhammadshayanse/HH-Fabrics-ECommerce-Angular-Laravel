# HH Fabrics: Project Context (auto-generated)
Generated: 2026-12-05 12:47

## Git
Branch: main
- 43474a3 HH Fabrics: Angular storefront + admin panel (frontend phase)
- cb7e3f8 Restore F1-F5 frontend, add Stitch images and Material Symbols
- 4a64d61 Revert "F0: Angular + Tailwind 4 + HH theme setup"
- 00769bf F0: Angular + Tailwind 4 + HH theme setup
- 4daf89d feat: real logo in header, footer, drawer
- bc755b6 fix: real logo and favicon set
- 578ee30 feat: F5 cart, checkout, order success and failed
- 0986484 fix: SSR server routes (wildcards only)
- b0f0451 fix: SSR render modes for dynamic routes
- 2306286 feat: frontend F1 to F4
Uncommitted changes: 4

## Root folders
- backend
- database
- deployment
- design
- docs
- frontend
- home.html.bak2
- _backup3_20261202_184107
- _backup_adminshell_160448
- _backup_admin_154105
- _backup_auth_134033
- _backup_catalog_102302
- _backup_compare_151507
- _backup_contact_134254
- _backup_focusfix2_145939
- _backup_focusfix_145804
- _backup_headercmp_153314
- _backup_homespace_153220
- _backup_hours_152855
- _backup_hover_144213
- _backup_logo_20261202_183410
- _backup_mark_20261202_191334
- _backup_marquee_182138
- _backup_photos_101820
- _backup_return2_151137
- _backup_return_144949
- _backup_reviewfix_151643
- _backup_review_151327
- _backup_select_151941
- _backup_singlefocus_150053
- _backup_social_152751
- _backup_social_152812
- _backup_swatch_102722
- _backup_wishbadge_145435
- _backup_wishcard_145546

## FRONTEND
Angular core: ^22.3.0 | tailwindcss: ^4.3.5

### Routes (path: lines)
File: src\app\app.routes.server.ts
  { path: 'admin/**',          renderMode: RenderMode.Client },
  { path: 'account/**',        renderMode: RenderMode.Client },
  { path: 'cart',              renderMode: RenderMode.Client },
  { path: 'checkout',          renderMode: RenderMode.Client },
  { path: 'order-success/:no', renderMode: RenderMode.Client },
  { path: 'order-failed',      renderMode: RenderMode.Client },
  { path: '**',                renderMode: RenderMode.Server }
File: src\app\app.routes.ts
  path: 'admin/login',
  path: 'admin',
  { path: '', loadComponent: () => import('./features/admin/dashboard/admin-dashboard').then(m => m.AdminDashboard) },
  { path: 'orders', loadComponent: () => import('./features/admin/orders/admin-orders').then(m => m.AdminOrders) },
  { path: 'orders/:id', loadComponent: () => import('./features/admin/orders/admin-order-detail').then(m => m.AdminOrderDetail) },
  { path: 'products', loadComponent: () => import('./features/admin/products/admin-products').then(m => m.AdminProducts) },
  { path: 'products/:id', loadComponent: () => import('./features/admin/products/admin-product-form').then(m => m.AdminProductForm) },
  { path: 'categories', loadComponent: () => import('./features/admin/products/admin-categories').then(m => m.AdminCategories) },
  { path: 'inventory', loadComponent: () => import('./features/admin/inventory/admin-inventory').then(m => m.AdminInventoryPage) },
  { path: 'customers', loadComponent: () => import('./features/admin/customers/admin-customers').then(m => m.AdminCustomers) },
  { path: 'returns', loadComponent: () => import('./features/admin/returns/admin-returns').then(m => m.AdminReturns) },
  { path: 'reviews', loadComponent: () => import('./features/admin/reviews/admin-reviews').then(m => m.AdminReviews) },
  { path: 'shipments', loadComponent: () => import('./features/admin/shipments/admin-shipments').then(m => m.AdminShipments) },
  { path: 'coupons', loadComponent: () => import('./features/admin/coupons/admin-coupons').then(m => m.AdminCoupons) },
  { path: 'banners', loadComponent: () => import('./features/admin/banners/admin-banners').then(m => m.AdminBanners) },
  { path: 'pages', loadComponent: () => import('./features/admin/pages/admin-pages').then(m => m.AdminPages) },
  { path: 'wholesale', loadComponent: () => import('./features/admin/wholesale/admin-wholesale').then(m => m.AdminWholesale) },
  { path: 'messages', loadComponent: () => import('./features/admin/messages/admin-messages').then(m => m.AdminMessages) },
  { path: 'reports', loadComponent: () => import('./features/admin/reports/admin-reports').then(m => m.AdminReports) },
  { path: 'settings', loadComponent: () => import('./features/admin/settings/admin-settings').then(m => m.AdminSettings) },
  { path: 'users', loadComponent: () => import('./features/admin/users/admin-users').then(m => m.AdminUsers) },
  { path: '**', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Page not fo
  path: '',
  { path: '', loadComponent: () => import('./features/home/home/home').then(m => m.Home) },
  { path: 'shop', loadComponent: () => import('./features/catalog/shop/shop').then(m => m.Shop) },
  { path: 'shop/:category', loadComponent: () => import('./features/catalog/collection/collection').then(m => m.Collection) },
  { path: 'colors/:color', loadComponent: () => import('./features/catalog/collection/collection').then(m => m.Collection) },
  { path: 'product/:slug', loadComponent: () => import('./features/catalog/product-detail/product-detail').then(m => m.ProductDetail) },
  { path: 'compare', loadComponent: () => import('./features/catalog/compare/compare').then(m => m.Compare) },
  { path: 'search', loadComponent: () => import('./features/catalog/search-results/search-results').then(m => m.SearchResults) },
  { path: 'cart', loadComponent: () => import('./features/cart/cart/cart').then(m => m.Cart) },
  { path: 'checkout', loadComponent: () => import('./features/cart/checkout/checkout').then(m => m.Checkout) },
  { path: 'order-success/:no', loadComponent: () => import('./features/cart/order-success/order-success').then(m => m.OrderSuccess) },
  { path: 'order-failed', loadComponent: () => import('./features/cart/order-failed/order-failed').then(m => m.OrderFailed) },
  { path: 'track-order', loadComponent: () => import('./features/tracking/track-order/track-order').then(m => m.TrackOrder) },
  { path: 'about', loadComponent: () => import('./features/content/about/about').then(m => m.About) },
  { path: 'contact', loadComponent: () => import('./features/content/contact/contact').then(m => m.Contact) },
  { path: 'faq', loadComponent: () => import('./features/content/faq/faq').then(m => m.Faq) },
  { path: 'policy/:slug', loadComponent: () => import('./features/content/policy/policy').then(m => m.Policy) },
  { path: 'suit-length-guide', loadComponent: () => import('./features/content/suit-length-guide/suit-length-guide').then(m => m.SuitLengthGuide) },
  { path: 'fabric-care', loadComponent: () => import('./features/content/fabric-care/fabric-care').then(m => m.FabricCare) },
  { path: 'wholesale', loadComponent: () => import('./features/content/wholesale/wholesale').then(m => m.Wholesale) },
  { path: 'swatch-request', loadComponent: () => import('./features/content/swatch-request/swatch-request').then(m => m.SwatchRequest) },
  { path: 'sign-in', loadComponent: () => import('./features/auth/sign-in/sign-in').then(m => m.SignIn) },
  { path: 'forgot-password', loadComponent: () => import('./features/auth/forgot-reset/forgot-reset').then(m => m.ForgotReset) },
  path: 'account',
  { path: '', loadComponent: () => import('./features/account/overview/overview').then(m => m.Overview) },
  { path: 'orders', loadComponent: () => import('./features/account/orders/orders').then(m => m.Orders) },
  { path: 'orders/:no', loadComponent: () => import('./features/account/order-detail/order-detail').then(m => m.OrderDetail) },
  { path: 'profile', loadComponent: () => import('./features/account/profile/profile').then(m => m.Profile) },
  { path: 'addresses', loadComponent: () => import('./features/account/addresses/addresses').then(m => m.Addresses) },
  { path: 'return/:no', loadComponent: () => import('./features/account/return-request/return-request').then(m => m.ReturnRequest) },
  { path: 'review/:no/:slug', loadComponent: () => import('./features/account/write-review/write-review').then(m => m.WriteReview) },
  { path: 'wishlist', loadComponent: () => import('./features/account/wishlist/wishlist').then(m => m.Wishlist) },
  { path: 'maintenance', loadComponent: () => import('./features/system/maintenance/maintenance').then(m => m.Maintenance) },
  { path: 'error', loadComponent: () => import('./features/system/server-error/server-error').then(m => m.ServerError) },
  { path: 'styleguide', loadComponent: () => import('./features/system/styleguide/styleguide').then(m => m.Styleguide) },
  { path: '**', loadComponent: () => import('./features/system/not-found/not-found').then(m => m.NotFound) },

### Expected storefront files (OK / MISSING)
[OK]      features\home\home\home.ts
[OK]      features\catalog\shop\shop.ts
[OK]      features\catalog\collection\collection.ts
[OK]      features\catalog\product-detail\product-detail.ts
[OK]      features\catalog\search-results\search-results.ts
[OK]      features\cart\cart\cart.ts
[OK]      features\cart\checkout\checkout.ts
[OK]      features\cart\order-success\order-success.ts
[OK]      features\cart\order-failed\order-failed.ts
[OK]      features\auth\sign-in\sign-in.ts
[OK]      features\auth\forgot-reset\forgot-reset.ts
[OK]      layouts\account-layout\account-layout.ts
[OK]      features\account\overview\overview.ts
[OK]      features\account\profile\profile.ts
[OK]      features\account\addresses\addresses.ts
[OK]      features\account\wishlist\wishlist.ts
[OK]      features\account\orders\orders.ts
[OK]      features\account\order-detail\order-detail.ts
[OK]      features\tracking\track-order\track-order.ts
[OK]      features\content\about\about.ts
[OK]      features\content\contact\contact.ts
[OK]      features\content\faq\faq.ts
[OK]      features\content\policy\policy.ts
[OK]      features\content\suit-length-guide\suit-length-guide.ts
[OK]      features\content\fabric-care\fabric-care.ts
[OK]      features\content\wholesale\wholesale.ts
[OK]      features\content\swatch-request\swatch-request.ts
[OK]      features\system\not-found\not-found.ts
[OK]      features\system\maintenance\maintenance.ts
[OK]      features\system\server-error\server-error.ts
[OK]      core\services\auth.ts
[OK]      core\services\address.ts
[OK]      core\services\wishlist.ts
[OK]      core\services\order.ts
[OK]      core\services\review.ts
[OK]      core\services\catalog.ts
[OK]      core\services\cart.ts
[OK]      core\services\toast.ts
[OK]      core\guards\auth.ts
[OK]      shared\components\footer\footer.ts
[OK]      shared\components\header\header.ts
[OK]      shared\components\announcement-bar\announcement-bar.ts

### Admin (files and folders with 'admin' in the path)
Admin .ts files: 36
- src\app\core\guards\admin.ts
- src\app\core\mock\admin-mock.ts
- src\app\core\services\admin-aftersales.ts
- src\app\core\services\admin-auth.ts
- src\app\core\services\admin-catalog.ts
- src\app\core\services\admin-data.ts
- src\app\core\services\admin-inventory.ts
- src\app\core\services\admin-ops.ts
- src\app\core\services\admin-system.ts
- src\app\features\admin\banners\admin-banners.ts
- src\app\features\admin\coupons\admin-coupons.ts
- src\app\features\admin\customers\admin-customers.ts
- src\app\features\admin\dashboard\admin-dashboard.ts
- src\app\features\admin\inventory\admin-inventory.ts
- src\app\features\admin\login\admin-login.ts
- src\app\features\admin\messages\admin-messages.ts
- src\app\features\admin\orders\admin-order-detail.ts
- src\app\features\admin\orders\admin-orders.ts
- src\app\features\admin\pages\admin-pages.ts
- src\app\features\admin\placeholder\admin-placeholder.ts
- src\app\features\admin\products\admin-categories.ts
- src\app\features\admin\products\admin-product-form.ts
- src\app\features\admin\products\admin-products.ts
- src\app\features\admin\reports\admin-reports.ts
- src\app\features\admin\returns\admin-returns.ts
- src\app\features\admin\reviews\admin-reviews.ts
- src\app\features\admin\settings\admin-settings.ts
- src\app\features\admin\shared\admin-format.ts
- src\app\features\admin\shared\admin-tabs.ts
- src\app\features\admin\shared\confirm-dialog.ts
- src\app\features\admin\shared\page-header.ts
- src\app\features\admin\shared\stat-card.ts
- src\app\features\admin\shipments\admin-shipments.ts
- src\app\features\admin\users\admin-users.ts
- src\app\features\admin\wholesale\admin-wholesale.ts
- src\app\layouts\admin-layout\admin-layout.ts

### All other .ts files under src\app (grouped)
- app.config.server.ts
- app.config.ts
- app.routes.server.ts
- app.routes.ts
- app.ts
- core\config\commerce.ts
- core\config\site.ts
- core\guards\auth.ts
- core\models\catalog.ts
- core\models\order.ts
- core\services\address.ts
- core\services\auth.ts
- core\services\cart.ts
- core\services\catalog.ts
- core\services\compare.ts
- core\services\order.ts
- core\services\review.ts
- core\services\toast.ts
- core\services\ui.ts
- core\services\wishlist.ts
- features\account\addresses\addresses.ts
- features\account\order-detail\order-detail.ts
- features\account\orders\orders.ts
- features\account\overview\overview.ts
- features\account\profile\profile.ts
- features\account\return-request\return-request.ts
- features\account\wishlist\wishlist.ts
- features\account\write-review\write-review.ts
- features\auth\forgot-reset\forgot-reset.ts
- features\auth\sign-in\sign-in.ts
- features\cart\cart\cart.ts
- features\cart\checkout\checkout.ts
- features\cart\order-failed\order-failed.ts
- features\cart\order-success\order-success.ts
- features\catalog\collection\collection.ts
- features\catalog\compare\compare.ts
- features\catalog\product-detail\product-detail.ts
- features\catalog\search-results\search-results.ts
- features\catalog\shop\shop.ts
- features\content\about\about.ts
- features\content\contact\contact.ts
- features\content\fabric-care\fabric-care.ts
- features\content\faq\faq.ts
- features\content\policy\policy.ts
- features\content\suit-length-guide\suit-length-guide.ts
- features\content\swatch-request\swatch-request.ts
- features\content\wholesale\wholesale.ts
- features\home\home\home.ts
- features\system\maintenance\maintenance.ts
- features\system\not-found\not-found.ts
- features\system\server-error\server-error.ts
- features\system\styleguide\styleguide.ts
- features\tracking\track-order\track-order.ts
- layouts\account-layout\account-layout.ts
- layouts\store-layout\store-layout.ts
- shared\components\announcement-bar\announcement-bar.ts
- shared\components\bottom-tab-bar\bottom-tab-bar.ts
- shared\components\brand-logo\brand-logo.component.ts
- shared\components\brand-logo\brand-logo.ts
- shared\components\breadcrumb\breadcrumb.ts
- shared\components\color-swatches\color-swatches.ts
- shared\components\empty-state\empty-state.ts
- shared\components\footer\footer.ts
- shared\components\header\header.ts
- shared\components\mega-menu\mega-menu.ts
- shared\components\mobile-drawer\mobile-drawer.ts
- shared\components\modal\modal.ts
- shared\components\price\price.ts
- shared\components\product-card\product-card.ts
- shared\components\product-listing\product-listing.ts
- shared\components\quantity-stepper\quantity-stepper.ts
- shared\components\select\select.ts
- shared\components\skeleton\skeleton.ts
- shared\components\status-chip\status-chip.ts
- shared\components\toast\toast.ts
- shared\components\whatsapp-button\whatsapp-button.ts
- shared\components\wishlist-button\wishlist-button.ts
- shared\pipes\rs-currency.ts

### Mock data (public\mock)
- categories.json (307 bytes, 4 items)
- products.json (2016 bytes, 3 items)

### Public assets
- apple-touch-icon.png (73121 bytes)
- favicon-16x16.png (975 bytes)
- favicon-32.png (2502 bytes)
- favicon-32x32.png (3105 bytes)
- favicon.ico (10576 bytes)
- icon-192.png (83792 bytes)
- icon-512.png (541372 bytes)
- logo-mark.webp (44524 bytes)
- site.webmanifest (343 bytes)

### Config (core\config)
--- commerce.ts
import { DeliveryKey, PaymentKey } from '../models/order';

export const COMMERCE = {
  freeDeliveryAbove: 6000,
  fees: { standard: 250, express: 450 } as Record<DeliveryKey, number>,
  eta: { standard: '3 to 5 working days', express: '1 to 2 working days' } as Record<DeliveryKey, string>,
  cities: ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan',
           'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 'Other'],
  payments: [
    { key: 'cod', label: 'Cash on Delivery', hint: 'Pay cash when the parcel arrives', icon: 'payments' },
    { key: 'easypaisa', label: 'Easypaisa', hint: 'Instant mobile wallet transfer', icon: 'smartphone' },
    { key: 'jazzcash', label: 'JazzCash', hint: 'Mobile account or MPIN account', icon: 'account_balance_wallet' },
    { key: 'ibft', label: 'Bank Transfer', hint: 'IBFT / Raast to HH fabrics account', icon: 'account_balance' },
  ] as { key: PaymentKey; label: string; hint: string; icon: string }[],
};

/** Standard is free above the threshold, express is always charged. */
export function deliveryFee(subtotal: number, key: DeliveryKey): number {
  if (subtotal <= 0) return 0;
  if (key === 'express') return COMMERCE.fees.express;
  return subtotal >= COMMERCE.freeDeliveryAbove ? 0 : COMMERCE.fees.standard;
}
--- site.ts
// TODO: replace the dummy contact details with the real ones before launch.
export const SITE = {
  name: 'HH fabrics',
  phone: '+92 307 2920092',
  whatsappNumber: '923072920092',
  email: 'hhfabrics.com@gmail.com',
  address: 'Ghousia Market, Shop No. 4, Chagla Street, Kharadar, Karachi',
  hours: 'Mon–Sat, 12:00 PM – 9:00 PM',
  freeDeliveryAbove: 6000,
  social: {
    instagram: 'https://www.instagram.com/h.h_fabrics?fqnt=dmM5NHplMm82N3Fu',
    facebook: 'https://www.facebook.com/share/1AS9KXARqS/',
    tiktok: 'https://www.tiktok.com/@hh_fabrics.com?_r=1&_t=ZS-9BuseEWCsIW',
  },
};

export const NAV_SHOP = [
  { name: 'Wash & Wear', slug: 'wash-and-wear', items: [
    { name: 'Bristol Textured', slug: 'bristol-textured' },
    { name: 'Fantasy Latha', slug: 'fantasy-latha' },
    { name: 'Four Season', slug: 'four-season' } ] },
  { name: 'Cotton', slug: 'cotton', items: [] },
  { name: 'Boski', slug: 'boski', items: [] },
  { name: 'Winter', slug: 'winter', items: [] },
];

// TODO: keep only the colors that are really in stock.
export const NAV_COLORS = [
  { name: 'Black', slug: 'black', hex: '#1C1C1E' },
  { name: 'Maroon', slug: 'maroon', hex: '#5A2A3A' },
  { name: 'Navy', slug: 'navy', hex: '#1F2D4A' },
  { name: 'Mustard', slug: 'mustard', hex: '#B9803A' },
  { name: 'Brown', slug: 'brown', hex: '#5A3E33' },
  { name: 'Teal', slug: 'teal', hex: '#2F6F8A' },
  { name: 'Olive', slug: 'olive', hex: '#5A5F3A' },
  { name: 'Taupe', slug: 'taupe', hex: '#9A8F78' },
  { name: 'Grey', slug: 'grey', hex: '#6B6D70' },
];

### API mode
- // Backend tayyar hone par useMock = false karein.
- export const API = { useMock: true, base: 'http://localhost:8000/api/v1' };
- if (!API.useMock) return this.http.get<Category[]>(`${API.base}/categories`);
- const source = API.useMock
TODO count in src: 0

### docs folders
- docs\ADMIN_CONTEXT.md
- docs\build-log.txt
- docs\BUILD_RESULT.txt
- docs\CONTEXT.txt
- docs\CURRENT_STATE.md
- docs\FRONTEND_CONTEXT.md
- docs\HH_CONTEXT_FOR_CLAUDE.md
- docs\RESPONSIVE_AUDIT.txt
- docs\RESPONSIVE_AUDIT_2.txt

## BACKEND
Backend folder: D:\Working_Data\Projects\HH_Fabrics\backend
Laravel: ^13.17 | PHP: ^8.3
Packages: php, laravel/framework, laravel/sanctum, laravel/tinker, spatie/laravel-permission
DB: DB_CONNECTION=mysql | DB_DATABASE=hh_fabrics

### database\migrations (19)
- 0001_01_01_000000_create_users_table.php
- 0001_01_01_000001_create_cache_table.php
- 0001_01_01_000002_create_jobs_table.php
- 2026_12_05_121020_create_permission_tables.php
- 2026_12_05_121020_create_personal_access_tokens_table.php
- 2026_12_05_130001_add_shop_fields_to_users_table.php
- 2026_12_05_130002_create_addresses_table.php
- 2026_12_05_130003_create_categories_table.php
- 2026_12_05_130004_create_colors_table.php
- 2026_12_05_130005_create_products_table.php
- 2026_12_05_130006_create_inventory_tables.php
- 2026_12_05_130007_create_coupons_tables.php
- 2026_12_05_130008_create_cart_and_wishlist_tables.php
- 2026_12_05_130009_create_orders_tables.php
- 2026_12_05_130010_create_payments_and_shipments_tables.php
- 2026_12_05_130011_link_stock_reservations_to_orders.php
- 2026_12_05_130012_create_after_sales_tables.php
- 2026_12_05_130013_create_content_and_form_tables.php
- 2026_12_05_130014_create_settings_audit_and_notification_tables.php

### database\seeders (5)
- AdminUserSeeder.php
- CatalogSeeder.php
- DatabaseSeeder.php
- RolesAndPermissionsSeeder.php
- SettingsSeeder.php

### app\Models (1)
- User.php

### app\Http\Controllers (1)
- Controller.php

### app\Http\Resources: (folder nahi hai)

### app\Http\Requests: (folder nahi hai)

### app\Http\Middleware: (folder nahi hai)

### app\Services: (folder nahi hai)

### tests (3)
- TestCase.php
- Feature\ExampleTest.php
- Unit\ExampleTest.php

### routes\api.php
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

### Seeder row counts (settings/roles etc.) agar DB chal raha ho
- roles: 5
- permissions: 19
- settings: 20
- categories: 4
- colors: 9
- products: 3
- product_variants: 10
- users: 1
- orders: 0
