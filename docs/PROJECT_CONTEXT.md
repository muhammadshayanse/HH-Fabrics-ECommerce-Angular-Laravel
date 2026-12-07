# HH Fabrics — Project Context (for Claude)

Is file ko har nayi chat/session ki shuruaat mein parh lo.
Source plan: HH_Fabrics_Complete_Project_Plan_V2.pdf

## 1. Project summary
- E-commerce website for fabrics (Pakistan). Base unit = 1 suit (4.5 m); double suit = 9 m = 2x price.
- Stack: Angular (standalone, lazy routes, SSR for storefront, Tailwind CSS 4) + Laravel REST API (/api/v1, Sanctum, Spatie Permission) + MySQL (utf8mb4, Laravel migrations = source of truth).
- Scope: 52 page templates (32 customer + 20 admin).
- Payments: COD, IBFT, Easypaisa, JazzCash (manual proof + staff verification; no card gateway).
- Delivery: standard Rs. 250 (3-5 days), express Rs. 450 (1-2 days), free standard above Rs. 6,000. (Confirm: free delivery on express?)
- Courier tracking manual initially.

## 2. Current status (Dec 7, 2026)
- Frontend: DONE (52 templates). Admin pages + checkout quote live API par; customer side ka integration check baqi.
- Backend: 50% se zyada done. Exact status neeche checklist mein update karo.

### Backend phase checklist
- [x] B0 Environment setup (PHP, Composer, Laravel, MySQL, .env)
- [x] B1 ERD, migrations, constraints, indexes, factories, seeders
- [x] B2 Auth, roles/permissions, profile, addresses
- [x] B3 Catalog (categories, products, variants, images, search, filters, SEO)
- [x] B4 Inventory (warehouses, stock ledger, reservations, low-stock alerts)
- [x] B5 Cart, server-side pricing, coupons, delivery quote, checkout
- [x] B6 Orders, status history, cancellation, invoice data
- [x] B7 Payment proof workflow, manual verification, COD
- [x] B8 Shipping/tracking, returns, exchanges, reviews
- [x] B9 Admin APIs, dashboard, exports, reports, expenses, audit logs
- [~] B10 (done: emails, rate limits, backup, preflight, token expiry; baqi: WhatsApp, API_SPEC) - Email/WhatsApp, queues, rate limits, feature tests, API docs

## 3. Remaining work (in order)
1. Backend ke baqi B-phases complete karna.
2. API_SPEC.md + DATABASE_SCHEMA.md final rakhna.
3. Backend feature tests: pricing, double-suit, coupons, stock race conditions, payment verification, order transitions, returns.
4. Integration: frontend mock data hata kar feature-by-feature /api/v1 se connect karna (environment-based API URLs).
5. Guards/interceptors real auth ke sath test; customer vs admin permission tests.
6. End-to-end: browse > cart > checkout > payment/COD > admin process > dispatch > tracking > delivered > review/return.
7. Security pass: rate limits, upload validation, CORS allowlist, admin 2FA, audit logs, .env secrets.
8. Performance/SEO: Lighthouse Performance 85+, SEO 90+; responsive 390/768/1440px + real devices.
9. Deployment: VPS, Nginx, Angular SSR (Node), Laravel PHP-FPM, private MySQL, queue worker + scheduler, SSL, backups, monitoring, rollback plan.
10. Launch: real business data, payment/courier config, admin training.

## 4. Critical rules
- Frontend kabhi final price/payment status/stock decide nahi karta; sab server-side.
- order_items mein name, SKU, color, length, qty, unit price ka snapshot.
- payment_status aur order_status alag. Screenshot upload se "paid" mark nahi hota.
- Stock changes stock_movements ledger mein; transactions + row locking.
- Order number unique & concurrency-safe (HH-2026-0001).
- Catalog soft-delete/deactivate; order history cascade-delete nahi.
- Returns: delivery ke 7 din mein, uncut/unopened. Cancellation sirf shipment se pehle.
- Reviews: verified purchasers only + admin moderation; fake review nahi.
- Composition supplier confirm hone tak "To be confirmed".

## 5. Open decisions
- Free delivery express par lagay ya nahi.
- Stock reservation expiry time.
- Courier, WhatsApp/email provider, payment account details, final policies & product data.

## 6. Working notes
- User Roman Urdu mein baat karta hai; usi mein jawab do.
- Sara kaam Windows PowerShell par hai: commands PowerShell syntax mein do (`&&` ki jagah `;`, `Remove-Item -Recurse -Force`, `Copy-Item`, `$env:VAR=`, `New-Item`). Paths Windows style.
- User chahta hai PDF/files na bhejein; commands aur text chat mein do.

