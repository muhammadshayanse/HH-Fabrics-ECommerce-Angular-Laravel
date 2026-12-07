#!/usr/bin/env bash
# Run on the server as the deploy user:  bash deployment/scripts/deploy.sh
set -euo pipefail
cd /var/www/hhfabrics
echo "== backup first =="
(cd backend && php artisan hh:backup)
git pull --ff-only
echo "== backend =="
cd backend
composer install --no-dev --optimize-autoloader --no-interaction
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan storage:link || true
php artisan hh:preflight
sudo systemctl restart hh-queue
echo "== frontend =="
cd ../frontend
npm ci
npx ng build
sudo systemctl restart hh-ssr
echo "== done =="