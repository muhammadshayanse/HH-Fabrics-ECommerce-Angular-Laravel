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
      { path: 'styleguide', loadComponent: () => import('./features/system/styleguide/styleguide').then(m => m.Styleguide) },
    ],
  },
];
