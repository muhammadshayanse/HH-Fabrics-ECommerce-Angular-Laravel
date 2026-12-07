# HH Fabrics - API Spec (/api/v1)

Auto-generated from `php artisan route:list`. Auth: public = no token, customer = Sanctum token, staff = admin token + permission.
Total routes: 123

## addresses

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/addresses` | public |  |
| POST | `/api/v1/addresses` | public |  |
| DELETE | `/api/v1/addresses/{id}` | public |  |
| PUT | `/api/v1/addresses/{id}` | public |  |
| POST | `/api/v1/addresses/{id}/default` | public |  |

## admin

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/admin/activity-logs` | staff |  |
| GET | `/api/v1/admin/banners` | staff |  |
| POST | `/api/v1/admin/banners` | staff |  |
| DELETE | `/api/v1/admin/banners/{id}` | staff |  |
| POST | `/api/v1/admin/banners/{id}` | staff |  |
| POST | `/api/v1/admin/banners/{id}/active` | staff |  |
| POST | `/api/v1/admin/banners/{id}/move` | staff |  |
| GET | `/api/v1/admin/catalog/meta` | staff |  |
| POST | `/api/v1/admin/categories` | staff |  |
| DELETE | `/api/v1/admin/categories/{id}` | staff |  |
| PUT | `/api/v1/admin/categories/{id}` | staff |  |
| POST | `/api/v1/admin/colors` | staff |  |
| DELETE | `/api/v1/admin/colors/{id}` | staff |  |
| PUT | `/api/v1/admin/colors/{id}` | staff |  |
| GET | `/api/v1/admin/coupons` | staff |  |
| POST | `/api/v1/admin/coupons` | staff |  |
| DELETE | `/api/v1/admin/coupons/{id}` | staff |  |
| POST | `/api/v1/admin/coupons/{id}/active` | staff |  |
| GET | `/api/v1/admin/customers` | staff |  |
| GET | `/api/v1/admin/customers/{id}` | staff |  |
| POST | `/api/v1/admin/customers/{id}/block` | staff |  |
| GET | `/api/v1/admin/dashboard` | staff |  |
| DELETE | `/api/v1/admin/images/{id}` | staff |  |
| GET | `/api/v1/admin/inventory` | staff |  |
| POST | `/api/v1/admin/inventory/adjust` | staff |  |
| GET | `/api/v1/admin/inventory/low-stock` | staff |  |
| GET | `/api/v1/admin/inventory/movements` | staff |  |
| POST | `/api/v1/admin/inventory/transfer` | staff |  |
| POST | `/api/v1/admin/login` | public |  |
| POST | `/api/v1/admin/logout` | staff |  |
| GET | `/api/v1/admin/me` | staff |  |
| GET | `/api/v1/admin/messages` | staff |  |
| PATCH | `/api/v1/admin/messages/{kind}/{id}` | staff |  |
| GET | `/api/v1/admin/orders` | staff |  |
| GET | `/api/v1/admin/orders/{no}` | staff |  |
| POST | `/api/v1/admin/orders/{no}/cancel` | staff |  |
| PUT | `/api/v1/admin/orders/{no}/shipment` | staff |  |
| POST | `/api/v1/admin/orders/{no}/status` | staff |  |
| GET | `/api/v1/admin/pages` | staff |  |
| PUT | `/api/v1/admin/pages/{slug}` | staff |  |
| GET | `/api/v1/admin/payments` | staff |  |
| GET | `/api/v1/admin/payments/{payment}/proofs/{proof}` | staff |  |
| POST | `/api/v1/admin/payments/{payment}/reject` | staff |  |
| POST | `/api/v1/admin/payments/{payment}/verify` | staff |  |
| GET | `/api/v1/admin/products` | staff |  |
| POST | `/api/v1/admin/products` | staff |  |
| DELETE | `/api/v1/admin/products/{id}` | staff |  |
| GET | `/api/v1/admin/products/{id}` | staff |  |
| PUT | `/api/v1/admin/products/{id}` | staff |  |
| POST | `/api/v1/admin/products/{id}/status` | staff |  |
| POST | `/api/v1/admin/products/{id}/variants` | staff |  |
| GET | `/api/v1/admin/reports` | staff |  |
| GET | `/api/v1/admin/returns` | staff |  |
| POST | `/api/v1/admin/returns/{id}/complete` | staff |  |
| POST | `/api/v1/admin/returns/{id}/decide` | staff |  |
| GET | `/api/v1/admin/reviews` | staff |  |
| POST | `/api/v1/admin/reviews/{id}/moderate` | staff |  |
| GET | `/api/v1/admin/roles` | staff |  |
| POST | `/api/v1/admin/roles` | staff |  |
| DELETE | `/api/v1/admin/roles/{name}` | staff |  |
| PUT | `/api/v1/admin/roles/{name}` | staff |  |
| GET | `/api/v1/admin/settings` | staff |  |
| PUT | `/api/v1/admin/settings` | staff |  |
| GET | `/api/v1/admin/shipments` | staff |  |
| GET | `/api/v1/admin/staff` | staff |  |
| POST | `/api/v1/admin/staff` | staff |  |
| PUT | `/api/v1/admin/staff/{id}` | staff |  |
| POST | `/api/v1/admin/staff/{id}/active` | staff |  |
| POST | `/api/v1/admin/subcategories` | staff |  |
| DELETE | `/api/v1/admin/subcategories/{id}` | staff |  |
| PUT | `/api/v1/admin/subcategories/{id}` | staff |  |
| DELETE | `/api/v1/admin/variants/{id}` | staff |  |
| PUT | `/api/v1/admin/variants/{id}` | staff |  |
| POST | `/api/v1/admin/variants/{id}/images` | staff |  |
| POST | `/api/v1/admin/variants/{id}/images/order` | staff |  |
| GET | `/api/v1/admin/warehouses` | staff |  |
| POST | `/api/v1/admin/warehouses` | staff |  |
| POST | `/api/v1/admin/warehouses/{id}/active` | staff |  |
| GET | `/api/v1/admin/wholesale` | staff |  |
| PATCH | `/api/v1/admin/wholesale/{id}` | staff |  |

## banners

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/banners` | public |  |

## categories

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/categories` | public |  |

## checkout

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/checkout/quote` | public |  |

## colors

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/colors` | public |  |

## contact

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/contact` | public |  |

## coupons

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/coupons/validate` | public |  |

## forgot-password

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/forgot-password` | public |  |

## login

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/login` | public |  |

## logout

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/logout` | public |  |

## me

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/me` | public |  |

## newsletter

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/newsletter` | public |  |

## orders

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/orders` | public |  |
| POST | `/api/v1/orders` | public |  |
| GET | `/api/v1/orders/{no}` | public |  |
| POST | `/api/v1/orders/{no}/cancel` | public |  |
| POST | `/api/v1/orders/{no}/payment-proof` | public |  |
| POST | `/api/v1/orders/{no}/return` | public |  |

## pages

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/pages/{slug}` | public |  |

## password

| Method | URI | Auth | Throttle |
|---|---|---|---|
| PUT | `/api/v1/password` | public |  |

## products

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/products` | public |  |
| GET | `/api/v1/products/{slug}` | public |  |
| GET | `/api/v1/products/{slug}/reviews` | public |  |

## profile

| Method | URI | Auth | Throttle |
|---|---|---|---|
| PUT | `/api/v1/profile` | public |  |

## register

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/register` | public |  |

## reset-password

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/reset-password` | public |  |

## returns

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/returns` | public |  |

## reviews

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/reviews` | public |  |
| GET | `/api/v1/reviews/mine` | public |  |

## search

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/search` | public |  |

## settings

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/settings/public` | public |  |

## stock-notify

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/stock-notify` | public |  |

## swatch-request

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/swatch-request` | public |  |

## track-order

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/track-order` | public |  |

## wholesale

| Method | URI | Auth | Throttle |
|---|---|---|---|
| POST | `/api/v1/wholesale` | public |  |

## wishlist

| Method | URI | Auth | Throttle |
|---|---|---|---|
| GET | `/api/v1/wishlist` | public |  |
| DELETE | `/api/v1/wishlist/{slug}` | public |  |
| PUT | `/api/v1/wishlist/{slug}` | public |  |
| POST | `/api/v1/wishlist/sync` | public |  |
