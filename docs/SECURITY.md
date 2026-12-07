# HH Fabrics - Security Checklist

- HTTPS only in production; APP_ENV=production, APP_DEBUG=false, LOG_LEVEL=warning or higher.
- Rate limits: login, admin login, forgot password, tracking, public forms, uploads (done).
- Tokens: customer 30 days, admin 12 hours (done).
- Strict CORS allowlist and FRONTEND_URL set in production .env.
- Uploads validated (type, size, decoded image); payment proofs stay private.
- Daily backup: php artisan hh:backup (scheduled); test a restore regularly; copy off-site encrypted.
- Run php artisan hh:preflight on the production server before launch; it must show 0 FAIL.
- Replace the default admin (admin@hhfabrics.pk) with the real owner account before launch.
- MySQL port 3306 must not be public.
- Audit log: payment verification, stock changes, role changes, settings.