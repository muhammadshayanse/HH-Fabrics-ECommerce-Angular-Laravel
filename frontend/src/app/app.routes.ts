import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layouts/store-layout/store-layout').then(m => m.StoreLayout),
    children: [
      { path: '', loadComponent: () => import('./features/home/home/home').then(m => m.Home) },
      { path: 'shop', loadComponent: () => import('./features/catalog/shop/shop').then(m => m.Shop) },
      { path: 'shop/:category', loadComponent: () => import('./features/catalog/collection/collection').then(m => m.Collection) },
      { path: 'colors/:color', loadComponent: () => import('./features/catalog/collection/collection').then(m => m.Collection) },
      { path: 'product/:slug', loadComponent: () => import('./features/catalog/product-detail/product-detail').then(m => m.ProductDetail) },
      { path: 'search', loadComponent: () => import('./features/catalog/search-results/search-results').then(m => m.SearchResults) },
      { path: 'cart', loadComponent: () => import('./features/cart/cart/cart').then(m => m.Cart) },
      { path: 'checkout', loadComponent: () => import('./features/cart/checkout/checkout').then(m => m.Checkout) },
      { path: 'order-success/:no', loadComponent: () => import('./features/cart/order-success/order-success').then(m => m.OrderSuccess) },
      { path: 'order-failed', loadComponent: () => import('./features/cart/order-failed/order-failed').then(m => m.OrderFailed) },
      { path: 'styleguide', loadComponent: () => import('./features/system/styleguide/styleguide').then(m => m.Styleguide) },
    ],
  },
];
