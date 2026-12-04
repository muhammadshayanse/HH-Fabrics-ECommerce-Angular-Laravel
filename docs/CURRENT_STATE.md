# HH Fabrics - Frontend Current State (2026-12-03 15:56)

## 1. Versions
Node: v24.16.0  npm: 11.13.0  Angular CLI: Angular CLI       : 22.3.0

## 2. package.json
```json
{
  "name": "frontend",
  "version": "0.0.0",
  "scripts": {
    "ng": "ng",
    "start": "ng serve",
    "build": "ng build",
    "watch": "ng build --watch --configuration development",
    "test": "ng test",
    "serve:ssr:frontend": "node dist/frontend/server/server.mjs"
  },
  "private": true,
  "packageManager": "npm@11.13.0",
  "dependencies": {
    "@angular/common": "^22.3.0",
    "@angular/compiler": "^22.3.0",
    "@angular/core": "^22.3.0",
    "@angular/forms": "^22.3.0",
    "@angular/platform-browser": "^22.3.0",
    "@angular/platform-server": "^22.3.0",
    "@angular/router": "^22.3.0",
    "@angular/ssr": "^22.3.0",
    "@tailwindcss/postcss": "^4.3.5",
    "express": "^5.1.0",
    "postcss": "^8.5.34",
    "rxjs": "~7.8.0",
    "tailwindcss": "^4.3.5",
    "tslib": "^2.3.0"
  },
  "devDependencies": {
    "@angular/build": "^22.3.0",
    "@angular/cli": "^22.3.0",
    "@angular/compiler-cli": "^22.3.0",
    "@types/express": "^5.0.1",
    "@types/node": "^22.12.0",
    "jsdom": "^31.0.0",
    "prettier": "^3.8.1",
    "typescript": "~6.0.2",
    "vitest": "^5.0.0"
  }
}
```

## 3. File tree (src + public, no node_modules)
```
src\index.html
src\main.server.ts
src\main.ts
src\server.ts
src\styles.css
src\app\app.config.server.ts
src\app\app.config.ts
src\app\app.css
src\app\app.html
src\app\app.routes.server.ts
src\app\app.routes.ts
src\app\app.spec.ts
src\app\app.ts
src\app\core\config\commerce.ts
src\app\core\config\site.ts
src\app\core\guards\admin.ts
src\app\core\guards\auth.ts
src\app\core\models\catalog.ts
src\app\core\models\order.ts
src\app\core\services\address.ts
src\app\core\services\admin-auth.ts
src\app\core\services\auth.ts
src\app\core\services\cart.ts
src\app\core\services\catalog.ts
src\app\core\services\compare.ts
src\app\core\services\order.ts
src\app\core\services\review.ts
src\app\core\services\toast.ts
src\app\core\services\ui.ts
src\app\core\services\wishlist.ts
src\app\features\account\addresses\addresses.ts
src\app\features\account\order-detail\order-detail.ts
src\app\features\account\orders\orders.ts
src\app\features\account\overview\overview.ts
src\app\features\account\profile\profile.ts
src\app\features\account\return-request\return-request.ts
src\app\features\account\wishlist\wishlist.ts
src\app\features\account\write-review\write-review.ts
src\app\features\admin\login\admin-login.ts
src\app\features\admin\placeholder\admin-placeholder.ts
src\app\features\auth\forgot-reset\forgot-reset.ts
src\app\features\auth\sign-in\sign-in.html
src\app\features\auth\sign-in\sign-in.ts
src\app\features\cart\cart\cart.html
src\app\features\cart\cart\cart.ts
src\app\features\cart\checkout\checkout.html
src\app\features\cart\checkout\checkout.ts
src\app\features\cart\order-failed\order-failed.html
src\app\features\cart\order-failed\order-failed.ts
src\app\features\cart\order-success\order-success.html
src\app\features\cart\order-success\order-success.ts
src\app\features\catalog\collection\collection.html
src\app\features\catalog\collection\collection.ts
src\app\features\catalog\compare\compare.ts
src\app\features\catalog\product-detail\product-detail.html
src\app\features\catalog\product-detail\product-detail.ts
src\app\features\catalog\search-results\search-results.html
src\app\features\catalog\search-results\search-results.ts
src\app\features\catalog\shop\shop.html
src\app\features\catalog\shop\shop.ts
src\app\features\content\about\about.ts
src\app\features\content\contact\contact.ts
src\app\features\content\fabric-care\fabric-care.ts
src\app\features\content\faq\faq.ts
src\app\features\content\policy\policy.ts
src\app\features\content\suit-length-guide\suit-length-guide.ts
src\app\features\content\swatch-request\swatch-request.ts
src\app\features\content\wholesale\wholesale.ts
src\app\features\home\home\home.css
src\app\features\home\home\home.html
src\app\features\home\home\home.ts
src\app\features\system\maintenance\maintenance.ts
src\app\features\system\not-found\not-found.ts
src\app\features\system\server-error\server-error.ts
src\app\features\system\styleguide\styleguide.html
src\app\features\system\styleguide\styleguide.ts
src\app\features\tracking\track-order\track-order.ts
src\app\layouts\account-layout\account-layout.ts
src\app\layouts\admin-layout\admin-layout.ts
src\app\layouts\store-layout\store-layout.html
src\app\layouts\store-layout\store-layout.ts
src\app\shared\components\announcement-bar\announcement-bar.html
src\app\shared\components\announcement-bar\announcement-bar.ts
src\app\shared\components\bottom-tab-bar\bottom-tab-bar.html
src\app\shared\components\bottom-tab-bar\bottom-tab-bar.ts
src\app\shared\components\brand-logo\brand-logo.component.ts
src\app\shared\components\brand-logo\brand-logo.css
src\app\shared\components\brand-logo\brand-logo.html
src\app\shared\components\brand-logo\brand-logo.ts
src\app\shared\components\breadcrumb\breadcrumb.html
src\app\shared\components\breadcrumb\breadcrumb.ts
src\app\shared\components\color-swatches\color-swatches.html
src\app\shared\components\color-swatches\color-swatches.ts
src\app\shared\components\empty-state\empty-state.html
src\app\shared\components\empty-state\empty-state.ts
src\app\shared\components\footer\footer.html
src\app\shared\components\footer\footer.ts
src\app\shared\components\header\header.html
src\app\shared\components\header\header.ts
src\app\shared\components\mega-menu\mega-menu.html
src\app\shared\components\mega-menu\mega-menu.ts
src\app\shared\components\mobile-drawer\mobile-drawer.html
src\app\shared\components\mobile-drawer\mobile-drawer.ts
src\app\shared\components\modal\modal.html
src\app\shared\components\modal\modal.ts
src\app\shared\components\price\price.ts
src\app\shared\components\product-card\product-card.html
src\app\shared\components\product-card\product-card.ts
src\app\shared\components\product-listing\product-listing.html
src\app\shared\components\product-listing\product-listing.ts
src\app\shared\components\quantity-stepper\quantity-stepper.html
src\app\shared\components\quantity-stepper\quantity-stepper.ts
src\app\shared\components\select\select.ts
src\app\shared\components\skeleton\skeleton.ts
src\app\shared\components\status-chip\status-chip.ts
src\app\shared\components\toast\toast.html
src\app\shared\components\toast\toast.ts
src\app\shared\components\whatsapp-button\whatsapp-button.html
src\app\shared\components\whatsapp-button\whatsapp-button.ts
src\app\shared\components\wishlist-button\wishlist-button.ts
src\app\shared\pipes\rs-currency.ts
public\apple-touch-icon.png
public\favicon-16x16.png
public\favicon-32.png
public\favicon-32x32.png
public\favicon.ico
public\icon-192.png
public\icon-512.png
public\logo-mark.webp
public\site.webmanifest
public\images\logo-mark.webp
public\images\logo.webp
public\images\brand\logo-full.png
public\mock\categories.json
public\mock\products.json
```

## 4. Routes files

### app.routes.server.ts
```ts
import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'admin/**',          renderMode: RenderMode.Client },
  { path: 'account/**',        renderMode: RenderMode.Client },
  { path: 'cart',              renderMode: RenderMode.Client },
  { path: 'checkout',          renderMode: RenderMode.Client },
  { path: 'order-success/:no', renderMode: RenderMode.Client },
  { path: 'order-failed',      renderMode: RenderMode.Client },
  { path: '**',                renderMode: RenderMode.Server }
];
```

### app.routes.ts
```ts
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
      { path: '', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Dashboard' } },
      { path: 'orders', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Orders' } },
      { path: 'orders/:id', loadComponent: () => import('./features/admin/placeholder/admin-placeholder').then(m => m.AdminPlaceholder), data: { title: 'Order detail' } },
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





```

## 5. styles.css (design tokens)
```css
@import "tailwindcss";

/* HH fabrics design tokens (names match the Stitch export, so Stitch classes port 1:1) */
@theme {
  --color-espresso-brown: #3B2F2A;
  --color-taupe-gold: #B59F83;
  --color-linen-off-white: #F5F1EA;
  --color-warm-linen: #D9D2C7;
  --color-accent: #B59F83;
  --color-on-accent: #241915;
  --color-success: #6B7F5A;
  --color-on-success: #0B0B0B;
  --color-error: #A8483B;
  --color-on-error: #FFFFFF;

  --color-light-primary: #3B2F2A;
  --color-light-on-primary: #FFFFFF;
  --color-light-primary-container: #51443E;
  --color-light-on-primary-container: #F5F1EA;
  --color-light-secondary: #6D5B43;
  --color-light-on-secondary: #FFFFFF;
  --color-light-secondary-container: #EAE3D8;
  --color-light-on-secondary-container: #3B2F2A;
  --color-light-background: #F5F1EA;
  --color-light-on-background: #3B2F2A;
  --color-light-surface: #F5F1EA;
  --color-light-on-surface: #3B2F2A;
  --color-light-surface-container-lowest: #FFFFFF;
  --color-light-surface-container-low: #EFEAE1;
  --color-light-surface-container: #D9D2C7;
  --color-light-surface-container-high: #CFC7BA;
  --color-light-on-surface-variant: #5E524C;
  --color-light-outline: #8C7F78;
  --color-light-outline-variant: #D9D2C7;

  --radius-sm: 4px;
  --radius-md: 12px;
  --radius-lg: 16px;

  --spacing-gutter-xs: 4px;
  --spacing-gutter-sm: 8px;
  --spacing-gutter-md: 12px;
  --spacing-gutter-lg: 16px;
  --spacing-gutter-xl: 24px;
  --spacing-section: 40px;
  --spacing-page-margin: 16px;

  --font-display: "Playfair Display", Georgia, serif;
  --font-headline: "Playfair Display", Georgia, serif;
  --font-title: "Inter", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  --font-label: "Inter", system-ui, sans-serif;

  --text-display-lg: 52px;            --text-display-lg--line-height: 60px;  --text-display-lg--letter-spacing: -0.5px;  --text-display-lg--font-weight: 600;
  --text-display-lg-mobile: 34px;     --text-display-lg-mobile--line-height: 39px; --text-display-lg-mobile--letter-spacing: -0.25px; --text-display-lg-mobile--font-weight: 600;
  --text-headline-lg: 40px;           --text-headline-lg--line-height: 46px; --text-headline-lg--letter-spacing: -0.25px; --text-headline-lg--font-weight: 600;
  --text-headline-lg-mobile: 28px;    --text-headline-lg-mobile--line-height: 32px; --text-headline-lg-mobile--font-weight: 600;
  --text-headline-md-desktop: 30px;   --text-headline-md-desktop--line-height: 35px; --text-headline-md-desktop--font-weight: 600;
  --text-headline-md: 22px;           --text-headline-md--line-height: 26px; --text-headline-md--font-weight: 600;
  --text-title-lg-desktop: 22px;      --text-title-lg-desktop--line-height: 26px; --text-title-lg-desktop--font-weight: 600;
  --text-title-lg: 18px;              --text-title-lg--line-height: 22px;    --text-title-lg--font-weight: 600;
  --text-title-md: 16px;              --text-title-md--line-height: 24px;    --text-title-md--font-weight: 600;
  --text-body-lg: 16px;               --text-body-lg--line-height: 26px;
  --text-body-md: 16px;               --text-body-md--line-height: 26px;
  --text-body-sm: 14px;               --text-body-sm--line-height: 22px;
  --text-label-lg: 16px;              --text-label-lg--line-height: 20px;    --text-label-lg--letter-spacing: 0.1px; --text-label-lg--font-weight: 500;
  --text-label-md: 14px;              --text-label-md--line-height: 18px;    --text-label-md--letter-spacing: 0.4px; --text-label-md--font-weight: 500;
  --text-label-sm: 12px;              --text-label-sm--line-height: 16px;    --text-label-sm--letter-spacing: 1.2px; --text-label-sm--font-weight: 500;
}

/* Design system: bare "rounded" = 8px (cards, panels) */
@layer utilities { .rounded { border-radius: 8px; } }

html { scroll-behavior: smooth; }
body {
  background-color: var(--color-light-surface);
  color: var(--color-light-on-surface);
  font-family: var(--font-body);
  font-size: 16px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
@layer base { h1, h2, h3 { font-family: var(--font-headline); color: var(--color-light-on-surface); } }
.material-symbols-outlined { font-variation-settings: "FILL" 0, "wght" 400; user-select: none; }
:focus-visible { outline: 2px solid var(--color-taupe-gold); outline-offset: 2px; }



/* Home hero: fabric weave texture (no photo needed) */
.hero-weave {
  background-image:
    radial-gradient(ellipse at 75% 40%, rgba(181, 159, 131, 0.18), transparent 60%),
    repeating-linear-gradient(45deg, rgba(245, 241, 234, 0.035) 0 1px, transparent 1px 5px),
    repeating-linear-gradient(-45deg, rgba(245, 241, 234, 0.03) 0 1px, transparent 1px 5px);
}
/* responsive safety: koi element bahar nikle to side-scroll na ho */
html, body { overflow-x: clip; }

/* ios-input-zoom: phone par input focus par zoom na ho */
@media (max-width: 640px) {
  input, select, textarea { font-size: 16px; }
}

/* input-double-box-fix v2: sirf bordered wrapper jis mein EK hi input ho (icon wale fields) */
:where(div, label)[class*="border"]:has(> input:not([type=checkbox]):not([type=radio]):not([type=file])):not(:has(> input ~ input)) > input:focus,
:where(div, label)[class*="border"]:has(> input:not([type=checkbox]):not([type=radio]):not([type=file])):not(:has(> input ~ input)) > input:focus-visible {
  outline: none;
  box-shadow: none;
  border-color: transparent;
}
/* wrapper khud focus par highlight ho */
:where(div, label)[class*="border"]:has(> input:not([type=checkbox]):not([type=radio]):not([type=file]):focus):not(:has(> input ~ input)) {
  border-color: var(--color-light-primary, #3b2f2a);
  box-shadow: 0 0 0 1px var(--color-light-primary, #3b2f2a);
}/* hh-single-focus: har form field par sirf ek focus box (outline + border dono nahi) */
input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):focus,
input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):focus-visible,
select:focus, select:focus-visible,
textarea:focus, textarea:focus-visible {
  outline: none;
  border-color: var(--color-light-primary, #3b2f2a);
  box-shadow: 0 0 0 1px var(--color-light-primary, #3b2f2a);
}/* Chrome autofill ka neela background hatao */
input:-webkit-autofill,
input:-webkit-autofill:hover,
input:-webkit-autofill:focus {
  -webkit-box-shadow: 0 0 0 1000px #fff inset;
  -webkit-text-fill-color: #2a211d;
  caret-color: #2a211d;
  transition: background-color 9999s ease-out 0s;
}

/* ===== hh-theme-scroll: sticky header, scrollbar, smooth effects ===== */
app-header {
  display: block;
  position: sticky;
  top: 0;
  z-index: 40;
}
@supports (animation-timeline: scroll()) {
  app-header {
    animation: hh-header-shadow linear both;
    animation-timeline: scroll(root);
    animation-range: 0 120px;
  }
  @keyframes hh-header-shadow {
    from { box-shadow: 0 0 0 0 rgba(59, 47, 42, 0); }
    to   { box-shadow: 0 8px 24px -10px rgba(59, 47, 42, 0.28); }
  }
}

html {
  scroll-padding-top: 5.5rem;
}
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
  router-outlet + * { animation: hh-page-in 320ms ease-out both; }
  @keyframes hh-page-in {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: none; }
  }
}

/* Scrollbar: Chrome / Edge / Safari */
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-track { background: #f1ece4; }
::-webkit-scrollbar-thumb {
  background: #a39a82;
  border-radius: 999px;
  border: 2px solid #f1ece4;
  transition: background-color 200ms ease;
}
::-webkit-scrollbar-thumb:hover { background: #3b2f2a; }
/* Firefox */
@supports not selector(::-webkit-scrollbar) {
  html { scrollbar-width: thin; scrollbar-color: #a39a82 #f1ece4; }
}
```

## 6. Shared components list
brand-logo.component.ts

## 7. Services and models
src\app\core\config\commerce.ts
src\app\core\config\site.ts
src\app\core\guards\admin.ts
src\app\core\guards\auth.ts
src\app\core\models\catalog.ts
src\app\core\models\order.ts
src\app\core\services\address.ts
src\app\core\services\admin-auth.ts
src\app\core\services\auth.ts
src\app\core\services\cart.ts
src\app\core\services\catalog.ts
src\app\core\services\compare.ts
src\app\core\services\order.ts
src\app\core\services\review.ts
src\app\core\services\toast.ts
src\app\core\services\ui.ts
src\app\core\services\wishlist.ts

## 8. Mock data files
categories.json
products.json

## 9. TODO / FIXME in code
site.ts:1 // TODO: replace the dummy contact details with the real ones before launch.
site.ts:27 // TODO: keep only the colors that are really in stock.

## 10. Git
```
cb7e3f8 Restore F1-F5 frontend, add Stitch images and Material Symbols
4a64d61 Revert "F0: Angular + Tailwind 4 + HH theme setup"
00769bf F0: Angular + Tailwind 4 + HH theme setup
4daf89d feat: real logo in header, footer, drawer
bc755b6 fix: real logo and favicon set
578ee30 feat: F5 cart, checkout, order success and failed
0986484 fix: SSR server routes (wildcards only)
b0f0451 fix: SSR render modes for dynamic routes
2306286 feat: frontend F1 to F4
 M public/apple-touch-icon.png
 M public/favicon-16x16.png
 M public/favicon-32x32.png
 M public/favicon.ico
 M public/icon-192.png
 M public/icon-512.png
 D public/images/stitch/img-01.jpg
 D public/images/stitch/img-02.jpg
 D public/images/stitch/img-03.jpg
 D public/images/stitch/img-04.jpg
 D public/images/stitch/img-05.jpg
 D public/images/stitch/img-06.jpg
 D public/images/stitch/img-07.jpg
 D public/images/stitch/img-08.jpg
 D public/images/stitch/img-09.jpg
 D public/images/stitch/img-10.jpg
 D public/images/stitch/img-11.jpg
 D public/images/stitch/img-12.jpg
 D public/images/stitch/img-13.jpg
 D public/images/stitch/img-14.jpg
 D public/images/stitch/img-15.jpg
 D public/images/stitch/img-16.jpg
 D public/images/stitch/img-17.jpg
 D public/images/stitch/img-18.jpg
 D public/images/stitch/img-19.jpg
 D public/images/stitch/img-20.jpg
 D public/images/stitch/img-21.jpg
 D public/images/stitch/img-22.jpg
 D public/images/stitch/img-23.jpg
 D public/logo-mark-old.png
 D public/logo-mark.png
 D public/logo-placeholder-backup.png
 D public/logo.png
 D public/logo.webp
 M src/app/app.routes.ts
 M src/app/core/config/site.ts
 M src/app/core/models/order.ts
 M src/app/core/services/order.ts
 M src/app/core/services/ui.ts
 M src/app/features/home/home/home.html
 M src/app/shared/components/announcement-bar/announcement-bar.html
 M src/app/shared/components/announcement-bar/announcement-bar.ts
 M src/app/shared/components/footer/footer.html
 M src/app/shared/components/footer/footer.ts
 M src/app/shared/components/header/header.html
 M src/app/shared/components/header/header.ts
 M src/app/shared/components/mega-menu/mega-menu.html
 M src/app/shared/components/mobile-drawer/mobile-drawer.html
 M src/app/shared/components/mobile-drawer/mobile-drawer.ts
 M src/app/shared/components/product-card/product-card.html
 M src/app/shared/components/product-card/product-card.ts
 M src/app/shared/components/product-listing/product-listing.html
 M src/app/shared/components/product-listing/product-listing.ts
 M src/index.html
 M src/styles.css
?? ../_backup3_20261202_184107/
?? ../_backup_admin_154105/
?? ../_backup_auth_134033/
?? ../_backup_compare_151507/
?? ../_backup_contact_134254/
?? ../_backup_focusfix2_145939/
?? ../_backup_focusfix_145804/
?? ../_backup_headercmp_153314/
?? ../_backup_homespace_153220/
?? ../_backup_hours_152855/
?? ../_backup_hover_144213/
?? ../_backup_logo_20261202_183410/
?? ../_backup_mark_20261202_191334/
?? ../_backup_return2_151137/
?? ../_backup_return_144949/
?? ../_backup_review_151327/
?? ../_backup_reviewfix_151643/
?? ../_backup_select_151941/
?? ../_backup_singlefocus_150053/
?? ../_backup_social_152751/
?? ../_backup_social_152812/
?? ../_backup_wishbadge_145435/
?? ../_backup_wishcard_145546/
?? ../docs/CURRENT_STATE.md
?? ../docs/FRONTEND_CONTEXT.md
?? ../docs/RESPONSIVE_AUDIT.txt
?? ../docs/RESPONSIVE_AUDIT_2.txt
?? ../footer.dark.bak.html
?? ../footer.html.bak
?? ../footer.html.bak2
?? ../footer.html.bak3
?? ../footer.html.bak4
?? public/favicon-32.png
?? public/images/brand/
?? public/images/logo-mark.webp
?? public/images/logo.webp
?? public/logo-mark.webp
?? src/app/core/guards/
?? src/app/core/services/address.ts
?? src/app/core/services/admin-auth.ts
?? src/app/core/services/auth.ts
?? src/app/core/services/compare.ts
?? src/app/core/services/review.ts
?? src/app/core/services/wishlist.ts
?? src/app/features/account/
?? src/app/features/admin/
?? src/app/features/auth/
?? src/app/features/catalog/compare/
?? src/app/features/content/
?? src/app/features/system/maintenance/
?? src/app/features/system/not-found/
?? src/app/features/system/server-error/
?? src/app/features/tracking/
?? src/app/layouts/account-layout/
?? src/app/layouts/admin-layout/
?? src/app/shared/components/brand-logo/
?? src/app/shared/components/select/
?? src/app/shared/components/wishlist-button/
?? ../header.html.bak5
?? ../home.html.bak
?? ../home.html.bak3
?? ../logo.webp.bak
?? ../sign-in.html.bak
?? ../sign-in.html.bak7
?? ../sign-in.html.bak8
?? ../sign-in.html.broken
?? ../styles.css.bak
```
