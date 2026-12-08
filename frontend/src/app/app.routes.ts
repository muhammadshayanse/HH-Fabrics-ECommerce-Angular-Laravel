import { authGuard } from './core/guards/auth';
import { adminGuard } from './core/guards/admin';
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'admin/login',
    loadComponent: () => import('./features/admin/login/admin-login').then(m => m.AdminLogin),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./layouts/admin-layout/admin-layout').then(m => m.AdminLayout),
    children: [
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
      { path: '**', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Page not found' } },
    ],
  },
  {
    path: '',
    loadComponent: () => import('./layouts/store-layout/store-layout').then(m => m.StoreLayout),
    children: [
      { path: '', loadComponent: () => import('./features/home/home/home').then(m => m.Home) },
      { path: 'shop', title: 'Shop all fabrics', loadComponent: () => import('./features/catalog/shop/shop').then(m => m.Shop) },
      { path: 'shop/:category', title: 'Fabric collection', loadComponent: () => import('./features/catalog/collection/collection').then(m => m.Collection) },
      { path: 'colors/:color', title: 'Fabrics by color', loadComponent: () => import('./features/catalog/collection/collection').then(m => m.Collection) },
      { path: 'product/:slug', title: 'Fabric details', loadComponent: () => import('./features/catalog/product-detail/product-detail').then(m => m.ProductDetail) },
      { path: 'compare', title: 'Compare fabrics', loadComponent: () => import('./features/catalog/compare/compare').then(m => m.Compare) },
      { path: 'search', title: 'Search', loadComponent: () => import('./features/catalog/search-results/search-results').then(m => m.SearchResults) },
      { path: 'cart', title: 'Shopping cart', loadComponent: () => import('./features/cart/cart/cart').then(m => m.Cart) },
      { path: 'checkout', title: 'Checkout', loadComponent: () => import('./features/cart/checkout/checkout').then(m => m.Checkout) },
      { path: 'order-success/:no', title: 'Order placed', loadComponent: () => import('./features/cart/order-success/order-success').then(m => m.OrderSuccess) },
      { path: 'order-failed', title: 'Payment pending', loadComponent: () => import('./features/cart/order-failed/order-failed').then(m => m.OrderFailed) },
      { path: 'track-order', title: 'Track your order', loadComponent: () => import('./features/tracking/track-order/track-order').then(m => m.TrackOrder) },
      { path: 'about', title: 'About us', loadComponent: () => import('./features/content/about/about').then(m => m.About) },
      { path: 'contact', title: 'Contact us', loadComponent: () => import('./features/content/contact/contact').then(m => m.Contact) },
      { path: 'notifications', title: 'Notifications', loadComponent: () => import('./features/notifications/notifications').then(m => m.Notifications) },
      { path: 'faq', title: 'FAQ', loadComponent: () => import('./features/content/faq/faq').then(m => m.Faq) },
      { path: 'policy/:slug', title: 'Policies', loadComponent: () => import('./features/content/policy/policy').then(m => m.Policy) },
      { path: 'suit-length-guide', title: 'Suit length guide', loadComponent: () => import('./features/content/suit-length-guide/suit-length-guide').then(m => m.SuitLengthGuide) },
      { path: 'fabric-care', title: 'Fabric care guide', loadComponent: () => import('./features/content/fabric-care/fabric-care').then(m => m.FabricCare) },
      { path: 'wholesale', title: 'Wholesale inquiry', loadComponent: () => import('./features/content/wholesale/wholesale').then(m => m.Wholesale) },
      { path: 'swatch-request', title: 'Request a swatch', loadComponent: () => import('./features/content/swatch-request/swatch-request').then(m => m.SwatchRequest) },
      { path: 'sign-in', title: 'Sign in', loadComponent: () => import('./features/auth/sign-in/sign-in').then(m => m.SignIn), data: { mode: 'signin' } },
      { path: 'register', title: 'Create account', loadComponent: () => import('./features/auth/sign-in/sign-in').then(m => m.SignIn), data: { mode: 'create' } },
      { path: 'forgot-password', title: 'Reset password', loadComponent: () => import('./features/auth/forgot-reset/forgot-reset').then(m => m.ForgotReset) },
      {
        path: 'account',
        canActivate: [authGuard],
        loadComponent: () => import('./layouts/account-layout/account-layout').then(m => m.AccountLayout),
        children: [
          { path: '', loadComponent: () => import('./features/account/overview/overview').then(m => m.Overview) },
          { path: 'orders', loadComponent: () => import('./features/account/orders/orders').then(m => m.Orders) },
          { path: 'orders/:no', loadComponent: () => import('./features/account/order-detail/order-detail').then(m => m.OrderDetail) },

          { path: 'profile', loadComponent: () => import('./features/account/profile/profile').then(m => m.Profile) },
          { path: 'addresses', loadComponent: () => import('./features/account/addresses/addresses').then(m => m.Addresses) },
          { path: 'return/:no', loadComponent: () => import('./features/account/return-request/return-request').then(m => m.ReturnRequest) },
          { path: 'review/:no/:slug', loadComponent: () => import('./features/account/write-review/write-review').then(m => m.WriteReview) },
          { path: 'wishlist', loadComponent: () => import('./features/account/wishlist/wishlist').then(m => m.Wishlist) },
        ],
      },
      { path: 'maintenance', title: 'Maintenance', loadComponent: () => import('./features/system/maintenance/maintenance').then(m => m.Maintenance) },
      { path: 'error', title: 'Something went wrong', loadComponent: () => import('./features/system/server-error/server-error').then(m => m.ServerError) },

      { path: '**', loadComponent: () => import('./features/system/not-found/not-found').then(m => m.NotFound) },
    ],
  },
];





