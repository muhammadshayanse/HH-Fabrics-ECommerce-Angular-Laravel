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
    Route::get('products/{slug}/reviews', [\App\Http\Controllers\Api\ReviewController::class, 'forProduct'])->middleware('throttle:60,1');
    Route::get('search', SearchController::class);
    Route::get('banners', [BannerController::class, 'index']);
    Route::get('pages/{slug}', [PageController::class, 'show']);
    Route::get('settings/public', [SettingController::class, 'publicSettings']);

    // Orders (guest ya login) + tracking
    Route::post('orders', [OrderController::class, 'store'])->middleware('throttle:10,1');
    Route::get('track-order', TrackingController::class)->middleware('throttle:tracking');

    // Auth
    Route::post('register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('admin/login', [AuthController::class, 'adminLogin'])->middleware('throttle:admin-login');
    Route::post('forgot-password', [AuthController::class, 'forgot'])->middleware('throttle:forgot');
    Route::post('reset-password', [AuthController::class, 'reset'])->middleware('throttle:5,1');
    Route::post('email/verify', [\App\Http\Controllers\Api\EmailVerificationController::class, 'verify'])->middleware('throttle:10,1');
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
        Route::put('profile', [AuthController::class, 'updateProfile']);
        Route::put('password', [AuthController::class, 'changePassword']);
        Route::post('email/resend', [\App\Http\Controllers\Api\EmailVerificationController::class, 'resend'])->middleware('throttle:3,10');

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
        Route::post('orders/{no}/return', [\App\Http\Controllers\Api\ReturnController::class, 'store'])->middleware('throttle:10,1');
        Route::get('returns', [\App\Http\Controllers\Api\ReturnController::class, 'index']);
        Route::post('reviews', [\App\Http\Controllers\Api\ReviewController::class, 'store'])->middleware('throttle:10,1');
        Route::get('reviews/mine', [\App\Http\Controllers\Api\ReviewController::class, 'mine']);
        Route::get('notifications', [\App\Http\Controllers\Api\NotificationController::class, 'index'])->middleware('throttle:60,1');
        Route::get('notifications/unread-count', [\App\Http\Controllers\Api\NotificationController::class, 'unreadCount'])->middleware('throttle:120,1');
        Route::post('notifications/read-all', [\App\Http\Controllers\Api\NotificationController::class, 'readAll'])->middleware('throttle:30,1');
        Route::post('notifications/{id}/read', [\App\Http\Controllers\Api\NotificationController::class, 'read'])->middleware('throttle:60,1');
    });

    // Coupons + payment proof (guest: order number + phone)
    Route::post('coupons/validate', [\App\Http\Controllers\Api\CouponController::class, 'check'])->middleware('throttle:20,1');
    Route::post('checkout/quote', \App\Http\Controllers\Api\CheckoutQuoteController::class)->middleware('throttle:60,1');
    Route::get('notifications', [\App\Http\Controllers\Api\NotificationController::class, 'index'])->middleware(['auth:sanctum', 'throttle:120,1']);
    Route::post('notifications/read', [\App\Http\Controllers\Api\NotificationController::class, 'read'])->middleware(['auth:sanctum', 'throttle:60,1']);
    Route::post('notifications/guest', [\App\Http\Controllers\Api\NotificationController::class, 'guest'])->middleware('throttle:30,1');
    Route::post('notifications/guest/read', [\App\Http\Controllers\Api\NotificationController::class, 'guestRead'])->middleware('throttle:30,1');
    Route::post('orders/{no}/payment-proof', [\App\Http\Controllers\Api\PaymentProofController::class, 'store'])->middleware('throttle:10,1');

    // Staff: payment verification (token "admin" + permission payments.verify)
    Route::prefix('admin')->middleware(['auth:sanctum', \App\Http\Middleware\EnsureAdminToken::class, 'throttle:240,1'])->group(function () {
        Route::get('payments', [\App\Http\Controllers\Api\Admin\PaymentController::class, 'index']);
        Route::get('payments/{payment}/proofs/{proof}', [\App\Http\Controllers\Api\Admin\PaymentController::class, 'proof']);
        Route::post('payments/{payment}/verify', [\App\Http\Controllers\Api\Admin\PaymentController::class, 'verify']);
        Route::post('payments/{payment}/reject', [\App\Http\Controllers\Api\Admin\PaymentController::class, 'reject']);
        Route::get('me', [\App\Http\Controllers\Api\Admin\SessionController::class, 'me']);
        Route::get('badges', [\App\Http\Controllers\Api\Admin\BadgeController::class, 'index']);
        Route::get('notifications', [\App\Http\Controllers\Api\Admin\NotificationController::class, 'index']);
        Route::post('logout', [\App\Http\Controllers\Api\Admin\SessionController::class, 'logout']);

        Route::get('roles', [\App\Http\Controllers\Api\Admin\RoleController::class, 'index']);
        Route::get('staff', [\App\Http\Controllers\Api\Admin\StaffController::class, 'index']);
        Route::post('staff', [\App\Http\Controllers\Api\Admin\StaffController::class, 'store']);
        Route::put('staff/{id}', [\App\Http\Controllers\Api\Admin\StaffController::class, 'update']);
        Route::post('staff/{id}/active', [\App\Http\Controllers\Api\Admin\StaffController::class, 'setActive']);

        Route::get('orders', [\App\Http\Controllers\Api\Admin\OrderController::class, 'index']);
        Route::get('orders/{no}', [\App\Http\Controllers\Api\Admin\OrderController::class, 'show']);
        Route::post('orders/{no}/status', [\App\Http\Controllers\Api\Admin\OrderController::class, 'status']);
        Route::post('orders/{no}/cancel', [\App\Http\Controllers\Api\Admin\OrderController::class, 'cancel']);
        Route::put('orders/{no}/shipment', [\App\Http\Controllers\Api\Admin\OrderController::class, 'shipment']);
        Route::get('shipments', [\App\Http\Controllers\Api\Admin\ShipmentController::class, 'index']);
        // ---- catalog admin (B9 slice 3) ----
        Route::controller(\App\Http\Controllers\Api\Admin\CatalogController::class)->group(function () {
            Route::get('catalog/meta', 'meta');
            Route::post('categories', 'storeCategory');
            Route::put('categories/{id}', 'updateCategory');
            Route::delete('categories/{id}', 'destroyCategory');
            Route::post('subcategories', 'storeSub');
            Route::put('subcategories/{id}', 'updateSub');
            Route::delete('subcategories/{id}', 'destroySub');
            Route::post('colors', 'storeColor');
            Route::put('colors/{id}', 'updateColor');
            Route::delete('colors/{id}', 'destroyColor');
        });
        Route::controller(\App\Http\Controllers\Api\Admin\ProductController::class)->group(function () {
            Route::get('products', 'index');
            Route::post('products', 'store');
            Route::get('products/{id}', 'show');
            Route::put('products/{id}', 'update');
            Route::post('products/{id}/status', 'status');
            Route::delete('products/{id}', 'destroy');
        });
        Route::controller(\App\Http\Controllers\Api\Admin\VariantController::class)->group(function () {
            Route::post('products/{id}/variants', 'store');
            Route::put('variants/{id}', 'update');
            Route::delete('variants/{id}', 'destroy');
            Route::post('variants/{id}/images', 'upload')->middleware('throttle:30,1');
            Route::post('variants/{id}/images/order', 'reorder');
            Route::delete('images/{id}', 'destroyImage');
        });
        // ---- inventory admin (B9 slice 4) ----
        Route::get('inventory', [\App\Http\Controllers\Api\Admin\InventoryController::class, 'index']);
        Route::get('inventory/low-stock', [\App\Http\Controllers\Api\Admin\InventoryController::class, 'lowStock']);
        Route::get('inventory/movements', [\App\Http\Controllers\Api\Admin\InventoryController::class, 'movements']);
        Route::post('inventory/adjust', [\App\Http\Controllers\Api\Admin\InventoryController::class, 'adjust']);
        Route::post('inventory/transfer', [\App\Http\Controllers\Api\Admin\InventoryController::class, 'transfer']);
        Route::get('warehouses', [\App\Http\Controllers\Api\Admin\WarehouseController::class, 'index']);
        Route::post('warehouses', [\App\Http\Controllers\Api\Admin\WarehouseController::class, 'store']);
        Route::post('warehouses/{id}/active', [\App\Http\Controllers\Api\Admin\WarehouseController::class, 'setActive']);
        // ---- after-sales + coupons admin (B9 slice 5a) ----
        Route::get('returns', [\App\Http\Controllers\Api\Admin\AfterSalesController::class, 'returns']);
        Route::post('returns/{id}/decide', [\App\Http\Controllers\Api\Admin\AfterSalesController::class, 'decide']);
        Route::post('returns/{id}/complete', [\App\Http\Controllers\Api\Admin\AfterSalesController::class, 'complete']);
        Route::get('reviews', [\App\Http\Controllers\Api\Admin\AfterSalesController::class, 'reviews']);
        Route::post('reviews/{id}/moderate', [\App\Http\Controllers\Api\Admin\AfterSalesController::class, 'moderate']);
        Route::get('coupons', [\App\Http\Controllers\Api\Admin\CouponController::class, 'index']);
        Route::post('coupons', [\App\Http\Controllers\Api\Admin\CouponController::class, 'store']);
        Route::post('coupons/{id}/active', [\App\Http\Controllers\Api\Admin\CouponController::class, 'setActive']);
        Route::delete('coupons/{id}', [\App\Http\Controllers\Api\Admin\CouponController::class, 'destroy']);

        // ---- customers, dashboard, reports (B9 slice 5b-1) ----
        Route::get('customers', [\App\Http\Controllers\Api\Admin\CustomerController::class, 'index']);
        Route::get('customers/{id}', [\App\Http\Controllers\Api\Admin\CustomerController::class, 'show']);
        Route::post('customers/{id}/block', [\App\Http\Controllers\Api\Admin\CustomerController::class, 'block']);
        Route::get('dashboard', [\App\Http\Controllers\Api\Admin\InsightsController::class, 'dashboard']);
        Route::get('reports', [\App\Http\Controllers\Api\Admin\InsightsController::class, 'reports']);

        // ---- banners, pages, wholesale, messages (B9 slice 5b-2) ----
        Route::get('banners', [\App\Http\Controllers\Api\Admin\ContentController::class, 'banners']);
        Route::post('banners', [\App\Http\Controllers\Api\Admin\ContentController::class, 'storeBanner'])->middleware('throttle:30,1');
        Route::post('banners/{id}', [\App\Http\Controllers\Api\Admin\ContentController::class, 'updateBanner'])->middleware('throttle:30,1');
        Route::post('banners/{id}/active', [\App\Http\Controllers\Api\Admin\ContentController::class, 'setBannerActive']);
        Route::post('banners/{id}/move', [\App\Http\Controllers\Api\Admin\ContentController::class, 'moveBanner']);
        Route::delete('banners/{id}', [\App\Http\Controllers\Api\Admin\ContentController::class, 'destroyBanner']);
        Route::get('pages', [\App\Http\Controllers\Api\Admin\ContentController::class, 'pages']);
        Route::put('pages/{slug}', [\App\Http\Controllers\Api\Admin\ContentController::class, 'updatePage']);
        Route::get('wholesale', [\App\Http\Controllers\Api\Admin\InboxController::class, 'wholesale']);
        Route::patch('wholesale/{id}', [\App\Http\Controllers\Api\Admin\InboxController::class, 'updateWholesale']);
        Route::get('messages', [\App\Http\Controllers\Api\Admin\InboxController::class, 'messages']);
        Route::patch('messages/{kind}/{id}', [\App\Http\Controllers\Api\Admin\InboxController::class, 'updateMessage']);

        // ---- settings, roles CRUD, activity logs (B9 slice 5b-3) ----
        Route::get('settings', [\App\Http\Controllers\Api\Admin\SettingsController::class, 'show']);
        Route::put('settings', [\App\Http\Controllers\Api\Admin\SettingsController::class, 'update']);
        Route::post('roles', [\App\Http\Controllers\Api\Admin\RoleController::class, 'store']);
        Route::put('roles/{name}', [\App\Http\Controllers\Api\Admin\RoleController::class, 'update']);
        Route::delete('roles/{name}', [\App\Http\Controllers\Api\Admin\RoleController::class, 'destroy']);
        Route::get('activity-logs', [\App\Http\Controllers\Api\Admin\ActivityController::class, 'index']);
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
