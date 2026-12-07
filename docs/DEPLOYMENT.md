# HH Fabrics - Deployment

Target (change if the host differs): Ubuntu 24.04 VPS, Nginx, PHP-FPM 8.5, Node 24, MySQL 8, Certbot.

## 1. One-time server setup
1. Install: nginx, mysql-server, php8.5-fpm + extensions (mysql, mbstring, xml, curl, zip, gd, bcmath, intl), composer, node 24, certbot, git.
2. MySQL: create database hh_fabrics (utf8mb4) and user hh_app with rights on that database only. Do not expose port 3306 publicly (bind 127.0.0.1, firewall).
3. Clone the repo to /var/www/hhfabrics; chown www-data on backend/storage and backend/bootstrap/cache.
4. Copy deployment/env.production.example to backend/.env, fill the CHANGE_ME values, then: php artisan key:generate
5. Copy deployment/nginx/*.conf to /etc/nginx/sites-available/, enable them, then get certificates:
   certbot --nginx -d hhfabrics.pk -d www.hhfabrics.pk -d api.hhfabrics.pk
6. Copy deployment/process-manager/*.service to /etc/systemd/system/ then:
   systemctl daemon-reload; systemctl enable --now hh-ssr hh-queue
7. Scheduler: copy hh-scheduler.cron to /etc/cron.d/hh-scheduler (runs backups and cleanup).
8. First deploy: bash deployment/scripts/deploy.sh

## 2. Before going live
- php artisan hh:preflight shows 0 FAIL.
- Create the real owner account; disable or change the default admin (admin@hhfabrics.pk).
- Load real products, prices, photos, stock; enter payment account details in Admin > Settings.
- Test a backup restore on a spare database.
- Verify SSR pages, canonical URLs and meta tags; run a full test order (COD and one manual payment).

## 3. Release and rollback
- Every release runs deploy.sh (it takes a backup first).
- Rollback: git checkout the previous tag/commit, rerun composer install and ng build, restart hh-ssr and hh-queue; restore the DB backup only if a migration must be undone.