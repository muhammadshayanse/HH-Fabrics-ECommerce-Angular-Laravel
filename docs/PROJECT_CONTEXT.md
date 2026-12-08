# HH Fabrics - Project Context (for Claude)

Har nayi chat/session ki shuruaat mein ye file parh lo. Aakhri update: 8 Dec 2026.
Source plan: HH_Fabrics_Complete_Project_Plan_V2.pdf

## 1. Project summary
- Pakistan ki unstitched men's fabric store. Brand text "HH Fabrics", asli logo, Stitch photos nahi.
- Base unit = 1 suit (4.5 m) = Rs. 4,850; double suit = 9 m = 2x price.
- Stack: Angular 22 (standalone, signals, SSR, Tailwind 4) + Laravel 13 REST API (/api/v1, Sanctum, Spatie Permission) + MySQL.
- Payments: COD, IBFT, Easypaisa, JazzCash (manual proof + staff verification; card gateway nahi).
- Delivery: standard Rs. 250 (3-5 din), express Rs. 450 (1-2 din), standard free Rs. 6,000 se upar. Express par free ho ya nahi: open decision (Settings me expressFree option).
- Courier tracking abhi manual.

## 2. Current status (8 Dec 2026)
- Backend: B0-B9 done. B10 zyada tar done (queued emails, rate limits, hh:backup, hh:preflight, token expiry customer 30d / admin 12h, security headers). Baqi: WhatsApp (provider decision pending), admin 2FA. Tests: 175 pass (dusre chat ki report; php artisan test se verify karo).
- Frontend: 52 templates, sab live API par, mock data hata diya. API URL src/environments se (dev: http://localhost:8000/api/v1).
- Admin pages live: login, dashboard, orders (+ payment verify/reject + proof viewer), shipments, products/variants/photos/categories/colors, inventory + warehouses, customers, returns, reviews, coupons, banners (image upload), pages (CMS), messages (contact + swatch), wholesale, reports, settings, users/roles/staff/activity logs, sidebar badges (/admin/badges), asli admin naam header me.
- Customer side live: catalog, search, product detail, cart + server quote, checkout, orders, payment proof, tracking, auth, profile, addresses, wishlist, compare, returns, reviews, forms (contact, swatch, wholesale), homepage hero (public banners).
- Frontend phases committed: F1 dashboard/customers/reports, F2 inventory, F3 returns/reviews/coupons, F4a banners/pages, F4b messages/wholesale/forms/home hero, F5 admin catalog, F6 order-detail payments, plus users/roles page, settings page.
- Abhi frontend me NAHI juda (backend routes maujood): newsletter (POST /newsletter, home page ka "Join" form dikhawa hai) aur stock-notify (POST /stock-notify, "notify me when back in stock").
- DB local hh_fabrics: 1 staff (HH Admin, admin@hhfabrics.pk), 3 test customers, 3 products sirf Wash and Wear category me.

## 3. Remaining work (in order)
1. Newsletter + stock-notify frontend ko API se jodna.
2. End-to-end test: browse > colour > cart > checkout (COD aur manual payment + proof) > admin verify > packed > shipped + tracking > delivered > review/return. Responsive 390/768/1440px aur asli Android/iPhone.
3. Production .env par hh:preflight FAIL saaf (local par 7 FAIL / 2 WARN normal); default admin ko asli owner se badalna.
4. Admin 2FA; WhatsApp notifications ready-to-switch-on shape me (Settings me abhi locked).
5. Lighthouse (Performance 85+, SEO 90+), SSR routes, meta, canonical.
6. Deployment: deployment/ folder tayyar (nginx, systemd hh-ssr/hh-queue, cron, deploy.sh, env.production.example) + docs/DEPLOYMENT.md. Server final hone par values badalni hain (assumed Ubuntu 24.04, hhfabrics.pk / api.hhfabrics.pk).
7. Launch data: contact details (frontend core/config/site.ts me TODO), bank/wallet details, asli products + photos, courier, privacy/terms text.
8. Cleanup: purane mock branches (API.mockAuth / API.mockOrders) aur legacy services (admin-ops.ts, admin-catalog.ts) jab kisi file ko zaroorat na rahe tab hatana (pehle grep karo).

## 4. Critical rules
- Frontend kabhi final price/payment status/stock decide nahi karta; sab server-side.
- order_items me name, SKU, color, length, qty, unit price ka snapshot.
- payment_status aur order_status alag. Screenshot upload se "paid" nahi hota; staff verify karta hai.
- Stock changes stock_movements ledger me; transactions + row locking.
- Order number unique (HH-2026-0001). Catalog soft-delete/deactivate; order history cascade-delete nahi.
- Returns/exchange: delivery ke 7 din me, uncut/unopened. Cancellation shipment se pehle.
- Reviews: verified purchasers only + admin moderation; fake review nahi.
- Composition supplier confirm hone tak "To be confirmed".
- Sensitive admin actions audit_logs me (Audit::log).

## 5. Architecture notes
- Backend: Api\* (public/customer) aur Api\Admin\* controllers; admin token ability `admin` (EnsureAdminToken), permissions via spatie (orders.manage, payments.verify, inventory.adjust, products.manage, categories.manage, content.manage, coupons.manage, returns.manage, reviews.moderate, settings.manage, users.manage, audit.view, ...). Roles: super_admin, manager, staff, support, customer. JsonResource::withoutWrapping().
- Frontend admin pattern: service per area (HttpClient + firstValueFrom), apiError(e) from core/services/admin-orders.ts, mutators return Promise<string|null> (null = success), race-protection seq counter, page loads only in browser (isPlatformBrowser, SSR), AdminAuthService.can('perm') se buttons gate.
- Token interceptor: admin token (hh_admin_token) sirf ${API.base}/admin/ URLs par, baqi par customer token (hh_token); 401 par expire + redirect.
- Banner/product photos public disk par; php artisan storage:link zaroori; APP_URL sahi hona chahiye.
- hh:deliver dev-only command hai (order delivered mark karke returns/reviews test karne ke liye).

## 6. Open decisions
Free delivery express par, stock reservation expiry, courier, WhatsApp/email provider, payment account details, final policies (privacy/terms), supplier-confirmed fabric composition, asli products aur photos.

## 7. Working notes
- User Roman Urdu me baat karta hai; usi me jawab do.
- Sara kaam Windows PowerShell 5.1 par: sirf paste hone wale commands/code, koi zip/PDF/doc nahi. Absolute paths, [IO.File]::WriteAllText + UTF8 (BOM nahi).
- Patches anchor-based: pehle anchor check, [patched]/[already]/[NOT PATCHED] print, edit se pehle .bak. `}` ke baad `else` nayi line par mat likho (console paste me fail hota hai). `&&` nahi chalta.
- Kisi file ko likhne se pehle usay dump karke dekho aur git status check karo; unseen file kabhi overwrite mat karo (ek baar ReturnController/ReviewController overwrite hui thi).
- Build (npx ng build exit 0) aur tests (php artisan test) pass hone par hi commit. Commit trailers: Co-Authored-By + Claude-Session.
- Dev: backend php artisan serve (8000), frontend npx ng serve (4200), queue php artisan queue:work.
- php artisan db:show aur --json fail hote hain (performance_schema permission); Schema facade use karo.