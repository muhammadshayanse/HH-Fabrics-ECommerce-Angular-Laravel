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
# Admin Context (2026-12-03 15:57)

## 1. Admin files already present
```
```

## 2. app.routes.ts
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

## 3. Layouts
src\app\layouts\account-layout\account-layout.ts
src\app\layouts\admin-layout\admin-layout.ts
src\app\layouts\store-layout\store-layout.html
src\app\layouts\store-layout\store-layout.ts

## 4. Shared components (selector + inputs/outputs)

### announcement-bar.ts
selector: 'app-announcement-bar',

### bottom-tab-bar.ts
selector: 'app-bottom-tab-bar',

### brand-logo.component.ts
selector: 'app-brand-logo',
@Input() height = 44;

### brand-logo.ts
selector: 'app-brand-logo',

### breadcrumb.ts
selector: 'app-breadcrumb',
export class Breadcrumb { items = input.required<Crumb[]>(); }

### color-swatches.ts
selector: 'app-color-swatches',
colors = input.required<SwatchColor[]>();
selected = model(0);
max = input(0);
size = input<'sm' | 'lg'>('sm');

### empty-state.ts
selector: 'app-empty-state',
icon = input('inventory_2');
title = input.required<string>();
message = input('');
ctaLabel = input('');
ctaLink = input('/shop');

### footer.ts
selector: 'app-footer',

### header.ts
selector: 'app-header',

### mega-menu.ts
selector: 'app-mega-menu',

### mobile-drawer.ts
selector: 'app-mobile-drawer',

### modal.ts
selector: 'app-modal',
open = model(false);
title = input.required<string>();

### price.ts
selector: 'app-price',
value = input.required<number>();
suffix = input('');

### product-card.ts
selector: 'app-product-card',
product = input.required<Product>();
categoryName = input('Wash & Wear');
badge = input<string | null>(null);

### product-listing.ts
selector: 'app-product-listing',
category = input<string | null>(null);
query = input('');
fixedColor = input('');
showCategories = input(false);

### quantity-stepper.ts
selector: 'app-quantity-stepper',
value = model(1);
min = input(1);
max = input(99);

### select.ts
selector: 'app-select',
options = input.required<SelectOption[]>();
value = input('');
label = input('Select');

### skeleton.ts
selector: 'app-skeleton',
h = input('h-4');
w = input('w-full');

### status-chip.ts
selector: 'app-status-chip',
tone = input<'neutral' | 'success' | 'warn' | 'error'>('neutral');

### toast.ts
selector: 'app-toast',

### whatsapp-button.ts
selector: 'app-whatsapp-button',

### wishlist-button.ts
selector: 'app-wishlist-button',
slug = input.required<string>();

### rs-currency.ts

## 5. Models

### catalog.ts
```ts
export interface Category {
  id: number; name: string; slug: string; image: string; productCount: number;
}
export interface Variant {
  id: number; sku: string; color: string; hex: string;
  stockSuits: number; price: number; images: string[];
}
export interface Product {
  id: number; slug: string; name: string; brand: string; categorySlug: string;
  description: string; composition: string; season: string; width: string;
  pricePerSuit: number; variants: Variant[];
}
export interface CartLine {
  variantId: number; productSlug: string; name: string; color: string;
  image: string; price: number; qty: number; length: 'suit' | 'double';
}
```

### order.ts
```ts
import { CartLine } from './catalog';

export type PaymentKey = 'cod' | 'ibft' | 'easypaisa' | 'jazzcash';
export type DeliveryKey = 'standard' | 'express';
export type OrderStatus = 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderInput {
  fullName: string; phone: string; email?: string;
  city: string; address: string; postalCode?: string; notes?: string;
  payment: PaymentKey; delivery: DeliveryKey; lines: CartLine[];
}
export interface ReturnRequest { type: 'exchange' | 'return'; reason: string; note?: string; createdAt: string; }
export interface Order {
  orderNo: string; createdAt: string; status: OrderStatus; userId?: number;
  customerName: string; phone: string; email?: string;
  city: string; address: string; postalCode?: string; notes?: string;
  payment: PaymentKey; delivery: DeliveryKey; lines: CartLine[];
  subtotal: number; deliveryFee: number; total: number;
  deliveredAt?: string; returnRequest?: ReturnRequest;
}
```

## 6. Services (public methods)

### address.ts
@Injectable({ providedIn: 'root' })
constructor() {
effect(() => { const u = this.auth.user(); this.list.set(u ? this.load(u.id) : []); });
add(a: Omit<Address, 'id' | 'isDefault'>) {
update(id: number, a: Omit<Address, 'id' | 'isDefault'>) { this.save(this.list().map(x => (x.id === id ? { ...x, ...a } : x))); }
remove(id: number) {
setDefault(id: number) { this.save(this.list().map(x => ({ ...x, isDefault: x.id === id }))); }

### admin-auth.ts
@Injectable({ providedIn: 'root' })
isAdmin = computed(() => !!this.user());
login(email: string, password: string): string | null {
logout() {

### auth.ts
@Injectable({ providedIn: 'root' })
isLoggedIn = computed(() => !!this.user());
register(name: string, email: string, phone: string, password: string): string | null {
login(identifier: string, password: string): string | null {
logout() { this.setSession(null); }
updateProfile(patch: { name: string; email: string; phone: string }) {
changePassword(current: string, next: string): string | null {

### cart.ts
@Injectable({ providedIn: 'root' })
count = computed(() => this.lines().reduce((n, l) => n + l.qty, 0));
subtotal = computed(() => this.lines().reduce((s, l) => s + l.price * l.qty, 0));
delivery = computed(() => deliveryFee(this.subtotal(), 'standard'));
total = computed(() => this.subtotal() + this.delivery());
add(line: CartLine) {
remove(variantId: number, length?: Len) {
setQty(variantId: number, qty: number, length?: Len) {
clear() { this.lines.set([]); this.save(); }

### catalog.ts
@Injectable({ providedIn: 'root' })
categories() {
products(categorySlug?: string) {
product(slug: string) {

### compare.ts
@Injectable({ providedIn: 'root' })
has(slug: string) { return this.slugs().includes(slug); }
full() { return this.slugs().length >= COMPARE_MAX; }
toggle(slug: string) {
clear() { this.set([]); }

### order.ts
@Injectable({ providedIn: 'root' })
mine = computed(() => {
place(input: OrderInput): Observable<Order> {
get(no: string): Order | null { return this.orders().find(o => o.orderNo === no) ?? null; }
patch(no: string, p: Partial<Order>) { this.save(this.orders().map(o => (o.orderNo === no ? { ...o, ...p } : o))); }

### review.ts
@Injectable({ providedIn: 'root' })
has(orderNo: string, slug: string) { return this.list().some(r => r.orderNo === orderNo && r.productSlug === slug); }
add(orderNo: string, productSlug: string, rating: number, text: string) {

### toast.ts
@Injectable({ providedIn: 'root' })
show(text: string, kind: ToastMsg['kind'] = 'info', ms = 3500) {
success(t: string) { this.show(t, 'success'); }
error(t: string) { this.show(t, 'error'); }
dismiss(id: number) { this.items.update(l => l.filter(x => x.id !== id)); }

### ui.ts
@Injectable({ providedIn: 'root' })
drawerOpen = signal(false);
toggleMega(k: 'shop' | 'colors') { this.mega.update(c => (c === k ? null : k)); }
openMega(k: 'shop' | 'colors') { clearTimeout(this.megaTimer); this.mega.set(k); }
cancelClose() { clearTimeout(this.megaTimer); }
closeMegaSoon() {
closeAll() { this.mega.set(null); this.drawerOpen.set(false); }

### wishlist.ts
@Injectable({ providedIn: 'root' })
constructor() {
effect(() => { this.auth.user(); this.slugs.set(this.load()); });
has(slug: string) { return this.slugs().includes(slug); }
toggle(slug: string) {

## 7. Mock data samples (first 25 lines each)

### categories.json (0.3 KB)
```json
[
  {"id":1,"name":"Wash and Wear","slug":"wash-and-wear","image":"","productCount":3},
  {"id":2,"name":"Cotton","slug":"cotton","image":"","productCount":0},
  {"id":3,"name":"Boski","slug":"boski","image":"","productCount":0},
  {"id":4,"name":"Winter","slug":"winter","image":"","productCount":0}
]
```

### products.json (2 KB)
```json
[
  {"id":1,"slug":"bristol-textured","name":"Bristol Textured","brand":"HH fabrics","categorySlug":"wash-and-wear",
   "description":"Textured slub weave with a soft hand feel. Wash and wear.",
   "composition":"To be confirmed","season":"All season","width":"To be confirmed","pricePerSuit":4850,
   "variants":[
    {"id":101,"sku":"BR-BLK-45","color":"Black","hex":"#1C1C1E","stockSuits":28,"price":4850,"images":[]},
    {"id":102,"sku":"BR-MRN-45","color":"Maroon","hex":"#5A2A3A","stockSuits":12,"price":4850,"images":[]},
    {"id":103,"sku":"BR-NVY-45","color":"Navy","hex":"#1F2D4A","stockSuits":22,"price":4850,"images":[]},
    {"id":104,"sku":"BR-MST-45","color":"Mustard","hex":"#B9803A","stockSuits":3,"price":4850,"images":[]}
   ]},
  {"id":2,"slug":"fantasy-latha","name":"Fantasy Latha","brand":"HH fabrics","categorySlug":"wash-and-wear",
   "description":"Smooth latha finish for everyday wear.",
   "composition":"To be confirmed","season":"All season","width":"To be confirmed","pricePerSuit":4850,
   "variants":[
    {"id":201,"sku":"FL-BLK-45","color":"Black","hex":"#1C1C1E","stockSuits":15,"price":4850,"images":[]},
    {"id":202,"sku":"FL-NVY-45","color":"Navy","hex":"#1F2D4A","stockSuits":9,"price":4850,"images":[]},
    {"id":203,"sku":"FL-GRY-45","color":"Grey","hex":"#6B6D70","stockSuits":20,"price":4850,"images":[]}
   ]},
  {"id":3,"slug":"four-season","name":"Four Season","brand":"HH fabrics","categorySlug":"wash-and-wear",
   "description":"A year-round weave that stays comfortable in every season.",
   "composition":"To be confirmed","season":"All season","width":"To be confirmed","pricePerSuit":4850,
   "variants":[
    {"id":301,"sku":"FS-NVY-45","color":"Navy","hex":"#1F2D4A","stockSuits":18,"price":4850,"images":[]},
    {"id":302,"sku":"FS-OLV-45","color":"Olive","hex":"#5A5F3A","stockSuits":0,"price":4850,"images":[]},
    {"id":303,"sku":"FS-TPE-45","color":"Taupe","hex":"#9A8F78","stockSuits":6,"price":4850,"images":[]}
```

## 8. styles.css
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

## 9. Reference page pattern: my-orders

### orders.ts
```
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';

@Component({
  selector: 'app-orders',
  imports: [RouterLink, EmptyState],
  template: `
<div class="flex flex-col gap-gutter-xl">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Customer Account</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">My Orders</h1></div>
  @if (svc.mine().length === 0) {
    <app-empty-state icon="package_2" title="No orders yet" message="When you place an order it will show up here." actionLabel="Shop fabrics" actionLink="/shop" />
  } @else {
    <div class="flex flex-col gap-gutter-lg">
      @for (o of svc.mine(); track o.orderNo) {
        <a [routerLink]="['/account/orders', o.orderNo]" class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md hover:border-light-primary">
          <div class="flex flex-col gap-1">
            <span class="font-label text-label-lg">{{ o.orderNo }}</span>
            <span class="font-body text-body-sm text-light-on-surface-variant">{{ date(o.createdAt) }} &middot; {{ count(o) }} item(s)</span>
          </div>
          <span class="px-2 py-0.5 rounded-sm bg-light-secondary-container font-label text-label-sm uppercase">{{ o.status }}</span>
          <span class="font-label text-label-lg tabular-nums">Rs. {{ fmt(o.total) }}</span>
        </a>
      }
    </div>
  }
</div>`,
})
export class Orders {
  svc = inject(OrderService);
  fmt(n: number) { return Number(n).toLocaleString('en-US'); }
  date(s: string) { return new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  count(o: { lines: { qty: number }[] }) { return o.lines.reduce((s, l) => s + l.qty, 0); }
}
```

## 10. Config

### angular.json
```
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": {
    "packageManager": "npm"
  },
  "newProjectRoot": "projects",
  "projects": {
    "frontend": {
      "projectType": "application",
      "schematics": {},
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": {
            "browser": "src/main.ts",
            "tsConfig": "tsconfig.app.json",
            "assets": [
              {
                "glob": "**/*",
                "input": "public"
              }
            ],
            "styles": [
              "src/styles.css"
            ],
            "server": "src/main.server.ts",
            "outputMode": "server",
            "security": {
              "allowedHosts": []
            },
            "ssr": {
              "entry": "src/server.ts"
            }
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "500kB",
                  "maximumError": "1MB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "4kB",
                  "maximumError": "8kB"
                }
              ],
              "outputHashing": "all"
            },
            "development": {
              "optimization": false,
              "extractLicenses": false,
              "sourceMap": true
            }
          },
          "defaultConfiguration": "production"
        },
        "serve": {
          "builder": "@angular/build:dev-server",
          "configurations": {
            "production": {
              "buildTarget": "frontend:build:production"
            },
            "development": {
              "buildTarget": "frontend:build:development"
            }
          },
          "defaultConfiguration": "development"
        },
        "test": {
          "builder": "@angular/build:unit-test"
        }
      }
    }
  }
}
```

### tsconfig.json
```
/* To learn more about Typescript configuration file: https://www.typescriptlang.org/docs/handbook/tsconfig-json.html. */
/* To learn more about Angular compiler options: https://angular.dev/reference/configs/angular-compiler-options. */
{
  "compileOnSave": false,
  "compilerOptions": {
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "experimentalDecorators": true,
    "importHelpers": true,
    "target": "ES2022",
    "module": "preserve"
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true
  },
  "files": [],
  "references": [
    {
      "path": "./tsconfig.app.json"
    },
    {
      "path": "./tsconfig.spec.json"
    }
  ]
}
```

### src\app\app.config.ts
```
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes), provideHttpClient(withFetch()), provideClientHydration()
  ]
};

```
