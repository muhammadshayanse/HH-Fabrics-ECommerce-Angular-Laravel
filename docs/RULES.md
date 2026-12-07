# HH Fabrics - Project Rules

- Frontend never decides price, payment status or stock. The server does.
- Base unit = 1 suit (4.5 m). Double suit = 9 m = 2x suit price.
- Delivery: standard Rs. 250 (3-5 days), express Rs. 450 (1-2 days), free standard above Rs. 6,000.
- Payments: COD, IBFT, Easypaisa, JazzCash. A screenshot never marks an order paid; staff verify.
- payment_status and order_status are separate.
- order_items keep a snapshot (name, SKU, color, length, qty, unit price).
- Stock changes only through stock_movements, inside transactions with row locks.
- Returns within 7 days of delivery, fabric uncut and unopened. Cancellation only before shipment.
- Reviews: verified buyers only, admin moderation, no fake reviews.
- Composition stays "To be confirmed" until the supplier confirms.
- Migrations in backend/database/migrations are the schema source of truth.
- Never commit .env, keys or backups.