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
      { path: 'products', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Products' } },
      { path: 'products/:id', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Add / edit product' } },
      { path: 'categories', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Categories' } },
      { path: 'inventory', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Inventory' } },
      { path: 'customers', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Customers' } },
      { path: 'returns', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Returns and exchanges' } },
      { path: 'reviews', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Review moderation' } },
      { path: 'shipments', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Shipments' } },
      { path: 'coupons', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Coupons' } },
      { path: 'banners', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Banners' } },
      { path: 'pages', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Pages' } },
      { path: 'wholesale', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Wholesale inquiries' } },
      { path: 'messages', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Messages' } },
      { path: 'reports', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Reports' } },
      { path: 'settings', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Settings' } },
      { path: 'users', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Users and roles' } },
      { path: '**', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Page not found' } },
    ],
  },
  {
    path: '',
    loadComponent: () => import('./layouts/store-layout/store-layout').then(m => m.StoreLayout),
    children: [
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
      { path: 'maintenance', loadComponent: () => import('./features/system/maintenance/maintenance').then(m => m.Maintenance) },
      { path: 'error', loadComponent: () => import('./features/system/server-error/server-error').then(m => m.ServerError) },

      { path: 'styleguide', loadComponent: () => import('./features/system/styleguide/styleguide').then(m => m.Styleguide) },
      { path: '**', loadComponent: () => import('./features/system/not-found/not-found').then(m => m.NotFound) },
    ],
  },
];





