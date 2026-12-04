# HH Fabrics - Frontend Context

_Auto-generated: 2026-12-03 14:40_

## Stack
- Angular ^22.3.0, Tailwind ^4.3.5, SSR enabled
- Plan: HH_Fabrics_Complete_Project_Plan_V2 (52 templates = 32 customer + 20 admin)
- Design source: Stitch export (85 screens). Mock data: categories.json, products.json

## Overall: 29 / 52 pages (~56%)
- Customer: 29 / 32
- Admin: 0 / 20 (admin/** abhi sirf placeholder route hai)

## Phase status
| Phase | Status |
|---|---|
| F0 Setup | Done |
| F1 Store layout | Done |
| F2 Shared components (20) | Done / ongoing |
| F3 Home | Done |
| F4 Shop/collection/search/product/compare (4/5) | Partial |
| F5 Cart/checkout/success/failed (4/4) | Done |
| F6 Tracking/content/forms (9/9) | Done |
| F7 Auth + account (9/11) | Partial |
| F8 404/maintenance (2/2) | Done |
| F9 Admin (0/20) | Not started |
| F10 SEO/a11y/tests (spec files: 1) | Not started |

## Customer pages missing (3)
- Compare  (/compare)
- Return request  (/account/return/:orderNo)
- Write review  (/account/review/:productId)
- Note: Register abhi sign-in page ka tab hai, alag /register route nahi (redirect baad mein)

## Admin pages missing (20)
- Admin login  (/admin/login)
- Dashboard  (/admin)
- Orders  (/admin/orders)
- Order detail  (/admin/orders/:id)
- Products  (/admin/products)
- Add/edit product  (/admin/products/:id)
- Categories  (/admin/categories)
- Inventory  (/admin/inventory)
- Customers  (/admin/customers)
- Returns  (/admin/returns)
- Reviews  (/admin/reviews)
- Shipments  (/admin/shipments)
- Coupons  (/admin/coupons)
- Banners  (/admin/banners)
- Pages manager  (/admin/pages)
- Wholesale inquiries  (/admin/wholesale)
- Messages  (/admin/messages)
- Reports  (/admin/reports)
- Settings  (/admin/settings)
- Users & roles  (/admin/users)

## Code inventory
- features: account, auth, cart, catalog, content, home, system, tracking
- shared components: announcement-bar, bottom-tab-bar, brand-logo, breadcrumb, color-swatches, empty-state, footer, header, mega-menu, mobile-drawer, modal, price, product-card, product-listing, quantity-stepper, skeleton, status-chip, toast, whatsapp-button, wishlist-button
- core services: address, auth, cart, catalog, order, review, toast, ui, wishlist
- guards: auth
- spec files: 1

## Routes found in code
- /
- /**
- /about
- /account
- /account/**
- /addresses
- /admin/**
- /cart
- /checkout
- /colors/:color
- /contact
- /error
- /fabric-care
- /faq
- /forgot-password
- /maintenance
- /order-failed
- /orders
- /orders/:no
- /order-success/:no
- /policy/:slug
- /product/:slug
- /profile
- /search
- /shop
- /shop/:category
- /sign-in
- /styleguide
- /suit-length-guide
- /swatch-request
- /track-order
- /wholesale
- /wishlist

## Pending (business owner)
- Shop contact: +92 307 2920092, Ghousia Market, Shop No. 4, Chagla Street, Kharadar, Karachi (hard-coded, baad mein settings API)
- Transparent logo (PNG/SVG); abhi texture photo ka crop
- Free delivery express par lagta hai ya nahi; stock reservation expiry; courier; payment accounts
- Fabric composition 'To be confirmed' jab tak supplier confirm na kare
- Social links placeholders ho sakte hain

## Done recently
- Footer (Stitch design, responsive), home WhatsApp/newsletter cards
- Sticky header, theme scrollbar, smooth scroll, page fade-in
- Sign-in logo/eye/focus/autofill fixes; contact info site-wide; responsive audit

## Next
1. Customer baqi pages: Compare, Return request, Write review (+ /register route)
2. Admin UI shell + 20 pages (F9)
3. Transparent logo + favicon
4. F10: SEO, a11y, Lighthouse, tests
5. ERD + API spec, phir Laravel (B0 onwards)
