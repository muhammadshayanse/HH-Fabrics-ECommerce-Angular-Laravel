# HH Fabrics

E-commerce for fabrics (Pakistan). Angular (SSR) + Laravel API + MySQL.

## Folders
- frontend/  Angular storefront + admin
- backend/   Laravel API (/api/v1)
- database/  ERD and backup notes
- docs/      API_SPEC, DATABASE_SCHEMA, RULES, SECURITY, DEPLOYMENT
- deployment/ Nginx and process configs

## Run locally
Backend:   cd backend; php artisan serve
Queue:     cd backend; php artisan queue:work
Frontend:  cd frontend; npx ng serve
Tests:     cd backend; php artisan test