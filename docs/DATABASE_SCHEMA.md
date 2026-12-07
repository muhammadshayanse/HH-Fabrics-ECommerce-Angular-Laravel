# HH Fabrics - Database Schema

Auto-generated from the live MySQL schema. Source of truth = Laravel migrations in backend/database/migrations.

Tables: 104


## addresses

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | no |  |
| label | varchar(40) | yes | NULL |
| full_name | varchar(120) | no |  |
| phone | varchar(20) | no |  |
| city | varchar(80) | no |  |
| address_line | varchar(255) | no |  |
| postal_code | varchar(12) | yes | NULL |
| is_default | tinyint(1) | no | 0 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (user_id) -> users(id) on delete cascade

Indexes:
- addresses_user_id_foreign: (user_id) 
- primary: (id) PRIMARY

## addresses

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | no |  |
| label | varchar(40) | yes | NULL |
| full_name | varchar(120) | no |  |
| phone | varchar(20) | no |  |
| city | varchar(80) | no |  |
| address_line | varchar(255) | no |  |
| postal_code | varchar(12) | yes | NULL |
| is_default | tinyint(1) | no | 0 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (user_id) -> users(id) on delete cascade

Indexes:
- addresses_user_id_foreign: (user_id) 
- primary: (id) PRIMARY

## audit_logs

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| action | varchar(80) | no |  |
| auditable_type | varchar(80) | yes | NULL |
| auditable_id | bigint(20) unsigned | yes | NULL |
| old_values | text | yes | NULL |
| new_values | text | yes | NULL |
| ip_address | varchar(45) | yes | NULL |
| user_agent | varchar(255) | yes | NULL |
| created_at | timestamp | no | current_timestamp() |

Foreign keys:
- (user_id) -> users(id) on delete set null

Indexes:
- audit_logs_action_index: (action) 
- audit_logs_auditable_type_auditable_id_index: (auditable_type, auditable_id) 
- audit_logs_created_at_index: (created_at) 
- audit_logs_user_id_foreign: (user_id) 
- primary: (id) PRIMARY

## audit_logs

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| action | varchar(80) | no |  |
| auditable_type | varchar(80) | yes | NULL |
| auditable_id | bigint(20) unsigned | yes | NULL |
| old_values | text | yes | NULL |
| new_values | text | yes | NULL |
| ip_address | varchar(45) | yes | NULL |
| user_agent | varchar(255) | yes | NULL |
| created_at | timestamp | no | current_timestamp() |

Foreign keys:
- (user_id) -> users(id) on delete set null

Indexes:
- audit_logs_action_index: (action) 
- audit_logs_auditable_type_auditable_id_index: (auditable_type, auditable_id) 
- audit_logs_created_at_index: (created_at) 
- audit_logs_user_id_foreign: (user_id) 
- primary: (id) PRIMARY

## banners

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| title | varchar(160) | no |  |
| subtitle | varchar(255) | yes | NULL |
| cta | varchar(60) | yes | NULL |
| image_path | varchar(255) | yes | NULL |
| image_alt | varchar(160) | yes | NULL |
| link_url | varchar(255) | yes | NULL |
| placement | varchar(30) | no | 'home_hero' |
| sort_order | smallint(5) unsigned | no | 0 |
| is_active | tinyint(1) | no | 1 |
| starts_at | timestamp | yes | NULL |
| ends_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- primary: (id) PRIMARY

## banners

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| title | varchar(160) | no |  |
| subtitle | varchar(255) | yes | NULL |
| cta | varchar(60) | yes | NULL |
| image_path | varchar(255) | yes | NULL |
| image_alt | varchar(160) | yes | NULL |
| link_url | varchar(255) | yes | NULL |
| placement | varchar(30) | no | 'home_hero' |
| sort_order | smallint(5) unsigned | no | 0 |
| is_active | tinyint(1) | no | 1 |
| starts_at | timestamp | yes | NULL |
| ends_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- primary: (id) PRIMARY

## cache

| Column | Type | Null | Default |
|---|---|---|---|
| key | varchar(255) | no |  |
| value | mediumtext | no |  |
| expiration | bigint(20) | no |  |

Indexes:
- cache_expiration_index: (expiration) 
- primary: (key) PRIMARY

## cache

| Column | Type | Null | Default |
|---|---|---|---|
| key | varchar(255) | no |  |
| value | mediumtext | no |  |
| expiration | bigint(20) | no |  |

Indexes:
- cache_expiration_index: (expiration) 
- primary: (key) PRIMARY

## cache_locks

| Column | Type | Null | Default |
|---|---|---|---|
| key | varchar(255) | no |  |
| owner | varchar(255) | no |  |
| expiration | bigint(20) | no |  |

Indexes:
- cache_locks_expiration_index: (expiration) 
- primary: (key) PRIMARY

## cache_locks

| Column | Type | Null | Default |
|---|---|---|---|
| key | varchar(255) | no |  |
| owner | varchar(255) | no |  |
| expiration | bigint(20) | no |  |

Indexes:
- cache_locks_expiration_index: (expiration) 
- primary: (key) PRIMARY

## cart_items

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| cart_id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | no |  |
| length | varchar(8) | no | 'suit' |
| quantity | smallint(5) unsigned | no | 1 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (cart_id) -> carts(id) on delete cascade
- (variant_id) -> product_variants(id) on delete cascade

Indexes:
- cart_items_cart_id_variant_id_length_unique: (cart_id, variant_id, length) UNIQUE
- cart_items_variant_id_foreign: (variant_id) 
- primary: (id) PRIMARY

## cart_items

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| cart_id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | no |  |
| length | varchar(8) | no | 'suit' |
| quantity | smallint(5) unsigned | no | 1 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (cart_id) -> carts(id) on delete cascade
- (variant_id) -> product_variants(id) on delete cascade

Indexes:
- cart_items_cart_id_variant_id_length_unique: (cart_id, variant_id, length) UNIQUE
- cart_items_variant_id_foreign: (variant_id) 
- primary: (id) PRIMARY

## carts

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| token | varchar(64) | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| last_activity_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (user_id) -> users(id) on delete set null

Indexes:
- carts_token_unique: (token) UNIQUE
- carts_user_id_foreign: (user_id) 
- primary: (id) PRIMARY

## carts

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| token | varchar(64) | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| last_activity_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (user_id) -> users(id) on delete set null

Indexes:
- carts_token_unique: (token) UNIQUE
- carts_user_id_foreign: (user_id) 
- primary: (id) PRIMARY

## categories

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(120) | no |  |
| slug | varchar(140) | no |  |
| image_path | varchar(255) | yes | NULL |
| is_active | tinyint(1) | no | 1 |
| sort_order | smallint(5) unsigned | no | 0 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |
| deleted_at | timestamp | yes | NULL |

Indexes:
- categories_slug_unique: (slug) UNIQUE
- primary: (id) PRIMARY

## categories

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(120) | no |  |
| slug | varchar(140) | no |  |
| image_path | varchar(255) | yes | NULL |
| is_active | tinyint(1) | no | 1 |
| sort_order | smallint(5) unsigned | no | 0 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |
| deleted_at | timestamp | yes | NULL |

Indexes:
- categories_slug_unique: (slug) UNIQUE
- primary: (id) PRIMARY

## colors

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(60) | no |  |
| hex | varchar(7) | no |  |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- colors_name_unique: (name) UNIQUE
- primary: (id) PRIMARY

## colors

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(60) | no |  |
| hex | varchar(7) | no |  |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- colors_name_unique: (name) UNIQUE
- primary: (id) PRIMARY

## contact_messages

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(120) | no |  |
| email | varchar(160) | yes | NULL |
| phone | varchar(20) | yes | NULL |
| subject | varchar(160) | yes | NULL |
| message | text | no |  |
| status | varchar(12) | no | 'new' |
| reply | text | yes | NULL |
| replied_at | timestamp | yes | NULL |
| handled_by | bigint(20) unsigned | yes | NULL |
| ip_address | varchar(45) | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (handled_by) -> users(id) on delete set null

Indexes:
- contact_messages_handled_by_foreign: (handled_by) 
- contact_messages_status_index: (status) 
- primary: (id) PRIMARY

## contact_messages

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(120) | no |  |
| email | varchar(160) | yes | NULL |
| phone | varchar(20) | yes | NULL |
| subject | varchar(160) | yes | NULL |
| message | text | no |  |
| status | varchar(12) | no | 'new' |
| reply | text | yes | NULL |
| replied_at | timestamp | yes | NULL |
| handled_by | bigint(20) unsigned | yes | NULL |
| ip_address | varchar(45) | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (handled_by) -> users(id) on delete set null

Indexes:
- contact_messages_handled_by_foreign: (handled_by) 
- contact_messages_status_index: (status) 
- primary: (id) PRIMARY

## coupon_usages

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| coupon_id | bigint(20) unsigned | no |  |
| order_id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| discount_amount | int(10) unsigned | no |  |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (coupon_id) -> coupons(id) on delete restrict
- (order_id) -> orders(id) on delete cascade
- (user_id) -> users(id) on delete set null

Indexes:
- coupon_usages_coupon_id_foreign: (coupon_id) 
- coupon_usages_order_id_unique: (order_id) UNIQUE
- coupon_usages_user_id_foreign: (user_id) 
- primary: (id) PRIMARY

## coupon_usages

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| coupon_id | bigint(20) unsigned | no |  |
| order_id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| discount_amount | int(10) unsigned | no |  |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (coupon_id) -> coupons(id) on delete restrict
- (order_id) -> orders(id) on delete cascade
- (user_id) -> users(id) on delete set null

Indexes:
- coupon_usages_coupon_id_foreign: (coupon_id) 
- coupon_usages_order_id_unique: (order_id) UNIQUE
- coupon_usages_user_id_foreign: (user_id) 
- primary: (id) PRIMARY

## coupons

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| code | varchar(40) | no |  |
| type | varchar(10) | no |  |
| value | int(10) unsigned | no |  |
| min_subtotal | int(10) unsigned | no | 0 |
| max_discount | int(10) unsigned | yes | NULL |
| usage_limit | int(10) unsigned | yes | NULL |
| per_user_limit | smallint(5) unsigned | yes | NULL |
| starts_at | timestamp | yes | NULL |
| expires_at | timestamp | yes | NULL |
| is_active | tinyint(1) | no | 1 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |
| deleted_at | timestamp | yes | NULL |

Indexes:
- coupons_code_unique: (code) UNIQUE
- primary: (id) PRIMARY

## coupons

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| code | varchar(40) | no |  |
| type | varchar(10) | no |  |
| value | int(10) unsigned | no |  |
| min_subtotal | int(10) unsigned | no | 0 |
| max_discount | int(10) unsigned | yes | NULL |
| usage_limit | int(10) unsigned | yes | NULL |
| per_user_limit | smallint(5) unsigned | yes | NULL |
| starts_at | timestamp | yes | NULL |
| expires_at | timestamp | yes | NULL |
| is_active | tinyint(1) | no | 1 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |
| deleted_at | timestamp | yes | NULL |

Indexes:
- coupons_code_unique: (code) UNIQUE
- primary: (id) PRIMARY

## failed_jobs

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| uuid | varchar(255) | no |  |
| connection | varchar(255) | no |  |
| queue | varchar(255) | no |  |
| payload | longtext | no |  |
| exception | longtext | no |  |
| failed_at | timestamp | no | current_timestamp() |

Indexes:
- failed_jobs_connection_queue_failed_at_index: (connection, queue, failed_at) 
- failed_jobs_uuid_unique: (uuid) UNIQUE
- primary: (id) PRIMARY

## failed_jobs

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| uuid | varchar(255) | no |  |
| connection | varchar(255) | no |  |
| queue | varchar(255) | no |  |
| payload | longtext | no |  |
| exception | longtext | no |  |
| failed_at | timestamp | no | current_timestamp() |

Indexes:
- failed_jobs_connection_queue_failed_at_index: (connection, queue, failed_at) 
- failed_jobs_uuid_unique: (uuid) UNIQUE
- primary: (id) PRIMARY

## job_batches

| Column | Type | Null | Default |
|---|---|---|---|
| id | varchar(255) | no |  |
| name | varchar(255) | no |  |
| total_jobs | int(11) | no |  |
| pending_jobs | int(11) | no |  |
| failed_jobs | int(11) | no |  |
| failed_job_ids | longtext | no |  |
| options | mediumtext | yes | NULL |
| cancelled_at | int(11) | yes | NULL |
| created_at | int(11) | no |  |
| finished_at | int(11) | yes | NULL |

Indexes:
- primary: (id) PRIMARY

## job_batches

| Column | Type | Null | Default |
|---|---|---|---|
| id | varchar(255) | no |  |
| name | varchar(255) | no |  |
| total_jobs | int(11) | no |  |
| pending_jobs | int(11) | no |  |
| failed_jobs | int(11) | no |  |
| failed_job_ids | longtext | no |  |
| options | mediumtext | yes | NULL |
| cancelled_at | int(11) | yes | NULL |
| created_at | int(11) | no |  |
| finished_at | int(11) | yes | NULL |

Indexes:
- primary: (id) PRIMARY

## jobs

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| queue | varchar(255) | no |  |
| payload | longtext | no |  |
| attempts | smallint(5) unsigned | no |  |
| reserved_at | int(10) unsigned | yes | NULL |
| available_at | int(10) unsigned | no |  |
| created_at | int(10) unsigned | no |  |

Indexes:
- jobs_queue_index: (queue) 
- primary: (id) PRIMARY

## jobs

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| queue | varchar(255) | no |  |
| payload | longtext | no |  |
| attempts | smallint(5) unsigned | no |  |
| reserved_at | int(10) unsigned | yes | NULL |
| available_at | int(10) unsigned | no |  |
| created_at | int(10) unsigned | no |  |

Indexes:
- jobs_queue_index: (queue) 
- primary: (id) PRIMARY

## migrations

| Column | Type | Null | Default |
|---|---|---|---|
| id | int(10) unsigned | no |  |
| migration | varchar(255) | no |  |
| batch | int(11) | no |  |

Indexes:
- primary: (id) PRIMARY

## migrations

| Column | Type | Null | Default |
|---|---|---|---|
| id | int(10) unsigned | no |  |
| migration | varchar(255) | no |  |
| batch | int(11) | no |  |

Indexes:
- primary: (id) PRIMARY

## model_has_permissions

| Column | Type | Null | Default |
|---|---|---|---|
| permission_id | bigint(20) unsigned | no |  |
| model_type | varchar(255) | no |  |
| model_id | bigint(20) unsigned | no |  |

Foreign keys:
- (permission_id) -> permissions(id) on delete cascade

Indexes:
- model_has_permissions_model_id_model_type_index: (model_id, model_type) 
- primary: (permission_id, model_id, model_type) PRIMARY

## model_has_permissions

| Column | Type | Null | Default |
|---|---|---|---|
| permission_id | bigint(20) unsigned | no |  |
| model_type | varchar(255) | no |  |
| model_id | bigint(20) unsigned | no |  |

Foreign keys:
- (permission_id) -> permissions(id) on delete cascade

Indexes:
- model_has_permissions_model_id_model_type_index: (model_id, model_type) 
- primary: (permission_id, model_id, model_type) PRIMARY

## model_has_roles

| Column | Type | Null | Default |
|---|---|---|---|
| role_id | bigint(20) unsigned | no |  |
| model_type | varchar(255) | no |  |
| model_id | bigint(20) unsigned | no |  |

Foreign keys:
- (role_id) -> roles(id) on delete cascade

Indexes:
- model_has_roles_model_id_model_type_index: (model_id, model_type) 
- primary: (role_id, model_id, model_type) PRIMARY

## model_has_roles

| Column | Type | Null | Default |
|---|---|---|---|
| role_id | bigint(20) unsigned | no |  |
| model_type | varchar(255) | no |  |
| model_id | bigint(20) unsigned | no |  |

Foreign keys:
- (role_id) -> roles(id) on delete cascade

Indexes:
- model_has_roles_model_id_model_type_index: (model_id, model_type) 
- primary: (role_id, model_id, model_type) PRIMARY

## newsletter_subscribers

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| contact | varchar(160) | no |  |
| contact_type | varchar(10) | no | 'email' |
| is_active | tinyint(1) | no | 1 |
| subscribed_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- newsletter_subscribers_contact_unique: (contact) UNIQUE
- primary: (id) PRIMARY

## newsletter_subscribers

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| contact | varchar(160) | no |  |
| contact_type | varchar(10) | no | 'email' |
| is_active | tinyint(1) | no | 1 |
| subscribed_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- newsletter_subscribers_contact_unique: (contact) UNIQUE
- primary: (id) PRIMARY

## notifications

| Column | Type | Null | Default |
|---|---|---|---|
| id | char(36) | no |  |
| type | varchar(255) | no |  |
| notifiable_type | varchar(255) | no |  |
| notifiable_id | bigint(20) unsigned | no |  |
| data | text | no |  |
| read_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- notifications_notifiable_type_notifiable_id_index: (notifiable_type, notifiable_id) 
- primary: (id) PRIMARY

## notifications

| Column | Type | Null | Default |
|---|---|---|---|
| id | char(36) | no |  |
| type | varchar(255) | no |  |
| notifiable_type | varchar(255) | no |  |
| notifiable_id | bigint(20) unsigned | no |  |
| data | text | no |  |
| read_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- notifications_notifiable_type_notifiable_id_index: (notifiable_type, notifiable_id) 
- primary: (id) PRIMARY

## order_items

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| order_id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | yes | NULL |
| product_name | varchar(160) | no |  |
| product_slug | varchar(180) | no |  |
| sku | varchar(64) | no |  |
| color_name | varchar(60) | no |  |
| color_hex | varchar(7) | no |  |
| length | varchar(8) | no | 'suit' |
| quantity | smallint(5) unsigned | no |  |
| unit_price | int(10) unsigned | no |  |
| line_total | int(10) unsigned | no |  |
| image_path | varchar(255) | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (order_id) -> orders(id) on delete cascade
- (variant_id) -> product_variants(id) on delete set null

Indexes:
- order_items_order_id_foreign: (order_id) 
- order_items_variant_id_index: (variant_id) 
- primary: (id) PRIMARY

## order_items

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| order_id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | yes | NULL |
| product_name | varchar(160) | no |  |
| product_slug | varchar(180) | no |  |
| sku | varchar(64) | no |  |
| color_name | varchar(60) | no |  |
| color_hex | varchar(7) | no |  |
| length | varchar(8) | no | 'suit' |
| quantity | smallint(5) unsigned | no |  |
| unit_price | int(10) unsigned | no |  |
| line_total | int(10) unsigned | no |  |
| image_path | varchar(255) | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (order_id) -> orders(id) on delete cascade
- (variant_id) -> product_variants(id) on delete set null

Indexes:
- order_items_order_id_foreign: (order_id) 
- order_items_variant_id_index: (variant_id) 
- primary: (id) PRIMARY

## order_sequences

| Column | Type | Null | Default |
|---|---|---|---|
| year | smallint(5) unsigned | no |  |
| last_number | int(10) unsigned | no | 0 |

Indexes:
- primary: (year) PRIMARY

## order_sequences

| Column | Type | Null | Default |
|---|---|---|---|
| year | smallint(5) unsigned | no |  |
| last_number | int(10) unsigned | no | 0 |

Indexes:
- primary: (year) PRIMARY

## order_status_histories

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| order_id | bigint(20) unsigned | no |  |
| from_status | varchar(24) | yes | NULL |
| to_status | varchar(24) | no |  |
| kind | varchar(10) | no | 'order' |
| note | varchar(255) | yes | NULL |
| changed_by | bigint(20) unsigned | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (changed_by) -> users(id) on delete set null
- (order_id) -> orders(id) on delete cascade

Indexes:
- order_status_histories_changed_by_foreign: (changed_by) 
- order_status_histories_order_id_created_at_index: (order_id, created_at) 
- primary: (id) PRIMARY

## order_status_histories

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| order_id | bigint(20) unsigned | no |  |
| from_status | varchar(24) | yes | NULL |
| to_status | varchar(24) | no |  |
| kind | varchar(10) | no | 'order' |
| note | varchar(255) | yes | NULL |
| changed_by | bigint(20) unsigned | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (changed_by) -> users(id) on delete set null
- (order_id) -> orders(id) on delete cascade

Indexes:
- order_status_histories_changed_by_foreign: (changed_by) 
- order_status_histories_order_id_created_at_index: (order_id, created_at) 
- primary: (id) PRIMARY

## orders

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| order_number | varchar(20) | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| customer_name | varchar(120) | no |  |
| customer_phone | varchar(20) | no |  |
| customer_email | varchar(160) | yes | NULL |
| city | varchar(80) | no |  |
| address_line | varchar(255) | no |  |
| postal_code | varchar(12) | yes | NULL |
| customer_notes | text | yes | NULL |
| subtotal | int(10) unsigned | no |  |
| delivery_fee | int(10) unsigned | no | 0 |
| discount_total | int(10) unsigned | no | 0 |
| total | int(10) unsigned | no |  |
| coupon_id | bigint(20) unsigned | yes | NULL |
| coupon_code | varchar(40) | yes | NULL |
| delivery_method | varchar(10) | no | 'standard' |
| payment_method | varchar(20) | no |  |
| order_status | varchar(20) | no | 'pending' |
| payment_status | varchar(24) | no | 'unpaid' |
| placed_at | timestamp | yes | NULL |
| cancelled_at | timestamp | yes | NULL |
| cancel_reason | varchar(255) | yes | NULL |
| delivered_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (coupon_id) -> coupons(id) on delete set null
- (user_id) -> users(id) on delete set null

Indexes:
- orders_coupon_id_foreign: (coupon_id) 
- orders_customer_phone_index: (customer_phone) 
- orders_order_number_unique: (order_number) UNIQUE
- orders_order_status_index: (order_status) 
- orders_payment_status_index: (payment_status) 
- orders_placed_at_index: (placed_at) 
- orders_user_id_foreign: (user_id) 
- primary: (id) PRIMARY

## orders

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| order_number | varchar(20) | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| customer_name | varchar(120) | no |  |
| customer_phone | varchar(20) | no |  |
| customer_email | varchar(160) | yes | NULL |
| city | varchar(80) | no |  |
| address_line | varchar(255) | no |  |
| postal_code | varchar(12) | yes | NULL |
| customer_notes | text | yes | NULL |
| subtotal | int(10) unsigned | no |  |
| delivery_fee | int(10) unsigned | no | 0 |
| discount_total | int(10) unsigned | no | 0 |
| total | int(10) unsigned | no |  |
| coupon_id | bigint(20) unsigned | yes | NULL |
| coupon_code | varchar(40) | yes | NULL |
| delivery_method | varchar(10) | no | 'standard' |
| payment_method | varchar(20) | no |  |
| order_status | varchar(20) | no | 'pending' |
| payment_status | varchar(24) | no | 'unpaid' |
| placed_at | timestamp | yes | NULL |
| cancelled_at | timestamp | yes | NULL |
| cancel_reason | varchar(255) | yes | NULL |
| delivered_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (coupon_id) -> coupons(id) on delete set null
- (user_id) -> users(id) on delete set null

Indexes:
- orders_coupon_id_foreign: (coupon_id) 
- orders_customer_phone_index: (customer_phone) 
- orders_order_number_unique: (order_number) UNIQUE
- orders_order_status_index: (order_status) 
- orders_payment_status_index: (payment_status) 
- orders_placed_at_index: (placed_at) 
- orders_user_id_foreign: (user_id) 
- primary: (id) PRIMARY

## pages

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| slug | varchar(120) | no |  |
| title | varchar(160) | no |  |
| body | longtext | yes | NULL |
| is_published | tinyint(1) | no | 0 |
| meta_title | varchar(160) | yes | NULL |
| meta_description | varchar(255) | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- pages_slug_unique: (slug) UNIQUE
- primary: (id) PRIMARY

## pages

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| slug | varchar(120) | no |  |
| title | varchar(160) | no |  |
| body | longtext | yes | NULL |
| is_published | tinyint(1) | no | 0 |
| meta_title | varchar(160) | yes | NULL |
| meta_description | varchar(255) | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- pages_slug_unique: (slug) UNIQUE
- primary: (id) PRIMARY

## password_reset_tokens

| Column | Type | Null | Default |
|---|---|---|---|
| email | varchar(255) | no |  |
| token | varchar(255) | no |  |
| created_at | timestamp | yes | NULL |

Indexes:
- primary: (email) PRIMARY

## password_reset_tokens

| Column | Type | Null | Default |
|---|---|---|---|
| email | varchar(255) | no |  |
| token | varchar(255) | no |  |
| created_at | timestamp | yes | NULL |

Indexes:
- primary: (email) PRIMARY

## payment_proofs

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| payment_id | bigint(20) unsigned | no |  |
| path | varchar(255) | no |  |
| original_name | varchar(160) | yes | NULL |
| mime | varchar(100) | no |  |
| size_bytes | int(10) unsigned | no |  |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (payment_id) -> payments(id) on delete cascade

Indexes:
- payment_proofs_payment_id_foreign: (payment_id) 
- primary: (id) PRIMARY

## payment_proofs

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| payment_id | bigint(20) unsigned | no |  |
| path | varchar(255) | no |  |
| original_name | varchar(160) | yes | NULL |
| mime | varchar(100) | no |  |
| size_bytes | int(10) unsigned | no |  |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (payment_id) -> payments(id) on delete cascade

Indexes:
- payment_proofs_payment_id_foreign: (payment_id) 
- primary: (id) PRIMARY

## payments

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| order_id | bigint(20) unsigned | no |  |
| method | varchar(20) | no |  |
| amount | int(10) unsigned | no |  |
| status | varchar(24) | no | 'pending' |
| reference | varchar(120) | yes | NULL |
| verified_by | bigint(20) unsigned | yes | NULL |
| verified_at | timestamp | yes | NULL |
| notes | varchar(255) | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (order_id) -> orders(id) on delete cascade
- (verified_by) -> users(id) on delete set null

Indexes:
- payments_order_id_index: (order_id) 
- payments_status_index: (status) 
- payments_verified_by_foreign: (verified_by) 
- primary: (id) PRIMARY

## payments

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| order_id | bigint(20) unsigned | no |  |
| method | varchar(20) | no |  |
| amount | int(10) unsigned | no |  |
| status | varchar(24) | no | 'pending' |
| reference | varchar(120) | yes | NULL |
| verified_by | bigint(20) unsigned | yes | NULL |
| verified_at | timestamp | yes | NULL |
| notes | varchar(255) | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (order_id) -> orders(id) on delete cascade
- (verified_by) -> users(id) on delete set null

Indexes:
- payments_order_id_index: (order_id) 
- payments_status_index: (status) 
- payments_verified_by_foreign: (verified_by) 
- primary: (id) PRIMARY

## permissions

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(255) | no |  |
| guard_name | varchar(255) | no |  |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- permissions_name_guard_name_unique: (name, guard_name) UNIQUE
- primary: (id) PRIMARY

## permissions

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(255) | no |  |
| guard_name | varchar(255) | no |  |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- permissions_name_guard_name_unique: (name, guard_name) UNIQUE
- primary: (id) PRIMARY

## personal_access_tokens

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| tokenable_type | varchar(255) | no |  |
| tokenable_id | bigint(20) unsigned | no |  |
| name | text | no |  |
| token | varchar(64) | no |  |
| abilities | text | yes | NULL |
| last_used_at | timestamp | yes | NULL |
| expires_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- personal_access_tokens_expires_at_index: (expires_at) 
- personal_access_tokens_tokenable_type_tokenable_id_index: (tokenable_type, tokenable_id) 
- personal_access_tokens_token_unique: (token) UNIQUE
- primary: (id) PRIMARY

## personal_access_tokens

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| tokenable_type | varchar(255) | no |  |
| tokenable_id | bigint(20) unsigned | no |  |
| name | text | no |  |
| token | varchar(64) | no |  |
| abilities | text | yes | NULL |
| last_used_at | timestamp | yes | NULL |
| expires_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- personal_access_tokens_expires_at_index: (expires_at) 
- personal_access_tokens_tokenable_type_tokenable_id_index: (tokenable_type, tokenable_id) 
- personal_access_tokens_token_unique: (token) UNIQUE
- primary: (id) PRIMARY

## product_images

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | no |  |
| path | varchar(255) | no |  |
| alt | varchar(160) | yes | NULL |
| sort_order | smallint(5) unsigned | no | 0 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (variant_id) -> product_variants(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- product_images_variant_id_sort_order_index: (variant_id, sort_order) 

## product_images

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | no |  |
| path | varchar(255) | no |  |
| alt | varchar(160) | yes | NULL |
| sort_order | smallint(5) unsigned | no | 0 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (variant_id) -> product_variants(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- product_images_variant_id_sort_order_index: (variant_id, sort_order) 

## product_variants

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| product_id | bigint(20) unsigned | no |  |
| color_id | bigint(20) unsigned | no |  |
| sku | varchar(64) | no |  |
| price | int(10) unsigned | no |  |
| is_active | tinyint(1) | no | 1 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |
| deleted_at | timestamp | yes | NULL |

Foreign keys:
- (color_id) -> colors(id) on delete restrict
- (product_id) -> products(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- product_variants_color_id_foreign: (color_id) 
- product_variants_product_id_color_id_unique: (product_id, color_id) UNIQUE
- product_variants_sku_unique: (sku) UNIQUE

## product_variants

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| product_id | bigint(20) unsigned | no |  |
| color_id | bigint(20) unsigned | no |  |
| sku | varchar(64) | no |  |
| price | int(10) unsigned | no |  |
| is_active | tinyint(1) | no | 1 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |
| deleted_at | timestamp | yes | NULL |

Foreign keys:
- (color_id) -> colors(id) on delete restrict
- (product_id) -> products(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- product_variants_color_id_foreign: (color_id) 
- product_variants_product_id_color_id_unique: (product_id, color_id) UNIQUE
- product_variants_sku_unique: (sku) UNIQUE

## products

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| category_id | bigint(20) unsigned | no |  |
| subcategory_id | bigint(20) unsigned | yes | NULL |
| name | varchar(160) | no |  |
| slug | varchar(180) | no |  |
| brand | varchar(80) | no | 'HH fabrics' |
| description | text | yes | NULL |
| composition | varchar(160) | no | 'To be confirmed' |
| season | varchar(60) | no | 'All season' |
| width | varchar(60) | no | 'To be confirmed' |
| price_per_suit | int(10) unsigned | no |  |
| status | varchar(10) | no | 'draft' |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |
| deleted_at | timestamp | yes | NULL |

Foreign keys:
- (category_id) -> categories(id) on delete restrict
- (subcategory_id) -> subcategories(id) on delete set null

Indexes:
- primary: (id) PRIMARY
- products_category_id_foreign: (category_id) 
- products_slug_unique: (slug) UNIQUE
- products_status_index: (status) 
- products_subcategory_id_foreign: (subcategory_id) 

## products

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| category_id | bigint(20) unsigned | no |  |
| subcategory_id | bigint(20) unsigned | yes | NULL |
| name | varchar(160) | no |  |
| slug | varchar(180) | no |  |
| brand | varchar(80) | no | 'HH fabrics' |
| description | text | yes | NULL |
| composition | varchar(160) | no | 'To be confirmed' |
| season | varchar(60) | no | 'All season' |
| width | varchar(60) | no | 'To be confirmed' |
| price_per_suit | int(10) unsigned | no |  |
| status | varchar(10) | no | 'draft' |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |
| deleted_at | timestamp | yes | NULL |

Foreign keys:
- (category_id) -> categories(id) on delete restrict
- (subcategory_id) -> subcategories(id) on delete set null

Indexes:
- primary: (id) PRIMARY
- products_category_id_foreign: (category_id) 
- products_slug_unique: (slug) UNIQUE
- products_status_index: (status) 
- products_subcategory_id_foreign: (subcategory_id) 

## return_request_items

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| return_request_id | bigint(20) unsigned | no |  |
| order_item_id | bigint(20) unsigned | no |  |
| quantity | smallint(5) unsigned | no | 1 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (order_item_id) -> order_items(id) on delete cascade
- (return_request_id) -> return_requests(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- return_request_items_order_item_id_foreign: (order_item_id) 
- return_request_items_return_request_id_foreign: (return_request_id) 

## return_request_items

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| return_request_id | bigint(20) unsigned | no |  |
| order_item_id | bigint(20) unsigned | no |  |
| quantity | smallint(5) unsigned | no | 1 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (order_item_id) -> order_items(id) on delete cascade
- (return_request_id) -> return_requests(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- return_request_items_order_item_id_foreign: (order_item_id) 
- return_request_items_return_request_id_foreign: (return_request_id) 

## return_requests

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| order_id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| type | varchar(10) | no | 'return' |
| reason | varchar(160) | no |  |
| details | text | yes | NULL |
| status | varchar(16) | no | 'pending' |
| resolution | varchar(20) | yes | NULL |
| admin_note | varchar(255) | yes | NULL |
| decided_by | bigint(20) unsigned | yes | NULL |
| decided_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (decided_by) -> users(id) on delete set null
- (order_id) -> orders(id) on delete cascade
- (user_id) -> users(id) on delete set null

Indexes:
- primary: (id) PRIMARY
- return_requests_decided_by_foreign: (decided_by) 
- return_requests_order_id_foreign: (order_id) 
- return_requests_status_index: (status) 
- return_requests_user_id_foreign: (user_id) 

## return_requests

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| order_id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| type | varchar(10) | no | 'return' |
| reason | varchar(160) | no |  |
| details | text | yes | NULL |
| status | varchar(16) | no | 'pending' |
| resolution | varchar(20) | yes | NULL |
| admin_note | varchar(255) | yes | NULL |
| decided_by | bigint(20) unsigned | yes | NULL |
| decided_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (decided_by) -> users(id) on delete set null
- (order_id) -> orders(id) on delete cascade
- (user_id) -> users(id) on delete set null

Indexes:
- primary: (id) PRIMARY
- return_requests_decided_by_foreign: (decided_by) 
- return_requests_order_id_foreign: (order_id) 
- return_requests_status_index: (status) 
- return_requests_user_id_foreign: (user_id) 

## reviews

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| product_id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | no |  |
| order_item_id | bigint(20) unsigned | yes | NULL |
| rating | tinyint(3) unsigned | no |  |
| title | varchar(120) | yes | NULL |
| body | text | no |  |
| status | varchar(12) | no | 'pending' |
| moderated_by | bigint(20) unsigned | yes | NULL |
| moderated_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (moderated_by) -> users(id) on delete set null
- (order_item_id) -> order_items(id) on delete set null
- (product_id) -> products(id) on delete cascade
- (user_id) -> users(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- reviews_moderated_by_foreign: (moderated_by) 
- reviews_order_item_id_foreign: (order_item_id) 
- reviews_product_id_status_index: (product_id, status) 
- reviews_status_index: (status) 
- reviews_user_id_product_id_unique: (user_id, product_id) UNIQUE

## reviews

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| product_id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | no |  |
| order_item_id | bigint(20) unsigned | yes | NULL |
| rating | tinyint(3) unsigned | no |  |
| title | varchar(120) | yes | NULL |
| body | text | no |  |
| status | varchar(12) | no | 'pending' |
| moderated_by | bigint(20) unsigned | yes | NULL |
| moderated_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (moderated_by) -> users(id) on delete set null
- (order_item_id) -> order_items(id) on delete set null
- (product_id) -> products(id) on delete cascade
- (user_id) -> users(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- reviews_moderated_by_foreign: (moderated_by) 
- reviews_order_item_id_foreign: (order_item_id) 
- reviews_product_id_status_index: (product_id, status) 
- reviews_status_index: (status) 
- reviews_user_id_product_id_unique: (user_id, product_id) UNIQUE

## role_has_permissions

| Column | Type | Null | Default |
|---|---|---|---|
| permission_id | bigint(20) unsigned | no |  |
| role_id | bigint(20) unsigned | no |  |

Foreign keys:
- (permission_id) -> permissions(id) on delete cascade
- (role_id) -> roles(id) on delete cascade

Indexes:
- primary: (permission_id, role_id) PRIMARY
- role_has_permissions_role_id_foreign: (role_id) 

## role_has_permissions

| Column | Type | Null | Default |
|---|---|---|---|
| permission_id | bigint(20) unsigned | no |  |
| role_id | bigint(20) unsigned | no |  |

Foreign keys:
- (permission_id) -> permissions(id) on delete cascade
- (role_id) -> roles(id) on delete cascade

Indexes:
- primary: (permission_id, role_id) PRIMARY
- role_has_permissions_role_id_foreign: (role_id) 

## roles

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(255) | no |  |
| label | varchar(60) | yes | NULL |
| description | varchar(255) | yes | NULL |
| guard_name | varchar(255) | no |  |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- primary: (id) PRIMARY
- roles_name_guard_name_unique: (name, guard_name) UNIQUE

## roles

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(255) | no |  |
| label | varchar(60) | yes | NULL |
| description | varchar(255) | yes | NULL |
| guard_name | varchar(255) | no |  |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- primary: (id) PRIMARY
- roles_name_guard_name_unique: (name, guard_name) UNIQUE

## sessions

| Column | Type | Null | Default |
|---|---|---|---|
| id | varchar(255) | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| ip_address | varchar(45) | yes | NULL |
| user_agent | text | yes | NULL |
| payload | longtext | no |  |
| last_activity | int(11) | no |  |

Indexes:
- primary: (id) PRIMARY
- sessions_last_activity_index: (last_activity) 
- sessions_user_id_index: (user_id) 

## sessions

| Column | Type | Null | Default |
|---|---|---|---|
| id | varchar(255) | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| ip_address | varchar(45) | yes | NULL |
| user_agent | text | yes | NULL |
| payload | longtext | no |  |
| last_activity | int(11) | no |  |

Indexes:
- primary: (id) PRIMARY
- sessions_last_activity_index: (last_activity) 
- sessions_user_id_index: (user_id) 

## settings

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| key | varchar(100) | no |  |
| value | text | yes | NULL |
| type | varchar(10) | no | 'string' |
| group | varchar(40) | no | 'general' |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- primary: (id) PRIMARY
- settings_group_index: (group) 
- settings_key_unique: (key) UNIQUE

## settings

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| key | varchar(100) | no |  |
| value | text | yes | NULL |
| type | varchar(10) | no | 'string' |
| group | varchar(40) | no | 'general' |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- primary: (id) PRIMARY
- settings_group_index: (group) 
- settings_key_unique: (key) UNIQUE

## shipment_events

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| shipment_id | bigint(20) unsigned | no |  |
| status | varchar(24) | no |  |
| description | varchar(255) | yes | NULL |
| occurred_at | timestamp | no | current_timestamp() |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (shipment_id) -> shipments(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- shipment_events_shipment_id_occurred_at_index: (shipment_id, occurred_at) 

## shipment_events

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| shipment_id | bigint(20) unsigned | no |  |
| status | varchar(24) | no |  |
| description | varchar(255) | yes | NULL |
| occurred_at | timestamp | no | current_timestamp() |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (shipment_id) -> shipments(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- shipment_events_shipment_id_occurred_at_index: (shipment_id, occurred_at) 

## shipments

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| order_id | bigint(20) unsigned | no |  |
| courier | varchar(80) | yes | NULL |
| tracking_number | varchar(80) | yes | NULL |
| tracking_url | varchar(255) | yes | NULL |
| status | varchar(24) | no | 'pending' |
| shipping_cost | int(10) unsigned | yes | NULL |
| shipped_at | timestamp | yes | NULL |
| delivered_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (order_id) -> orders(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- shipments_order_id_foreign: (order_id) 
- shipments_status_index: (status) 
- shipments_tracking_number_index: (tracking_number) 

## shipments

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| order_id | bigint(20) unsigned | no |  |
| courier | varchar(80) | yes | NULL |
| tracking_number | varchar(80) | yes | NULL |
| tracking_url | varchar(255) | yes | NULL |
| status | varchar(24) | no | 'pending' |
| shipping_cost | int(10) unsigned | yes | NULL |
| shipped_at | timestamp | yes | NULL |
| delivered_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (order_id) -> orders(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- shipments_order_id_foreign: (order_id) 
- shipments_status_index: (status) 
- shipments_tracking_number_index: (tracking_number) 

## stock_movements

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | no |  |
| warehouse_id | bigint(20) unsigned | no |  |
| type | varchar(24) | no |  |
| quantity_change | int(11) | no |  |
| quantity_after | int(10) unsigned | no |  |
| reason | varchar(255) | yes | NULL |
| reference_type | varchar(40) | yes | NULL |
| reference_id | bigint(20) unsigned | yes | NULL |
| user_id | bigint(20) unsigned | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (user_id) -> users(id) on delete set null
- (variant_id) -> product_variants(id) on delete restrict
- (warehouse_id) -> warehouses(id) on delete restrict

Indexes:
- primary: (id) PRIMARY
- stock_movements_reference_type_reference_id_index: (reference_type, reference_id) 
- stock_movements_user_id_foreign: (user_id) 
- stock_movements_variant_id_created_at_index: (variant_id, created_at) 
- stock_movements_warehouse_id_foreign: (warehouse_id) 

## stock_movements

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | no |  |
| warehouse_id | bigint(20) unsigned | no |  |
| type | varchar(24) | no |  |
| quantity_change | int(11) | no |  |
| quantity_after | int(10) unsigned | no |  |
| reason | varchar(255) | yes | NULL |
| reference_type | varchar(40) | yes | NULL |
| reference_id | bigint(20) unsigned | yes | NULL |
| user_id | bigint(20) unsigned | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (user_id) -> users(id) on delete set null
- (variant_id) -> product_variants(id) on delete restrict
- (warehouse_id) -> warehouses(id) on delete restrict

Indexes:
- primary: (id) PRIMARY
- stock_movements_reference_type_reference_id_index: (reference_type, reference_id) 
- stock_movements_user_id_foreign: (user_id) 
- stock_movements_variant_id_created_at_index: (variant_id, created_at) 
- stock_movements_warehouse_id_foreign: (warehouse_id) 

## stock_notifications

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| contact | varchar(160) | no |  |
| notified_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (user_id) -> users(id) on delete set null
- (variant_id) -> product_variants(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- stock_notifications_user_id_foreign: (user_id) 
- stock_notifications_variant_id_contact_unique: (variant_id, contact) UNIQUE

## stock_notifications

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | yes | NULL |
| contact | varchar(160) | no |  |
| notified_at | timestamp | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (user_id) -> users(id) on delete set null
- (variant_id) -> product_variants(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- stock_notifications_user_id_foreign: (user_id) 
- stock_notifications_variant_id_contact_unique: (variant_id, contact) UNIQUE

## stock_reservations

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | no |  |
| warehouse_id | bigint(20) unsigned | no |  |
| quantity | int(10) unsigned | no |  |
| token | varchar(64) | no |  |
| status | varchar(12) | no | 'active' |
| order_id | bigint(20) unsigned | yes | NULL |
| expires_at | timestamp | no | current_timestamp() |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (order_id) -> orders(id) on delete set null
- (variant_id) -> product_variants(id) on delete cascade
- (warehouse_id) -> warehouses(id) on delete restrict

Indexes:
- primary: (id) PRIMARY
- stock_reservations_expires_at_index: (expires_at) 
- stock_reservations_order_id_index: (order_id) 
- stock_reservations_status_expires_at_index: (status, expires_at) 
- stock_reservations_token_index: (token) 
- stock_reservations_variant_id_foreign: (variant_id) 
- stock_reservations_warehouse_id_foreign: (warehouse_id) 

## stock_reservations

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | no |  |
| warehouse_id | bigint(20) unsigned | no |  |
| quantity | int(10) unsigned | no |  |
| token | varchar(64) | no |  |
| status | varchar(12) | no | 'active' |
| order_id | bigint(20) unsigned | yes | NULL |
| expires_at | timestamp | no | current_timestamp() |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (order_id) -> orders(id) on delete set null
- (variant_id) -> product_variants(id) on delete cascade
- (warehouse_id) -> warehouses(id) on delete restrict

Indexes:
- primary: (id) PRIMARY
- stock_reservations_expires_at_index: (expires_at) 
- stock_reservations_order_id_index: (order_id) 
- stock_reservations_status_expires_at_index: (status, expires_at) 
- stock_reservations_token_index: (token) 
- stock_reservations_variant_id_foreign: (variant_id) 
- stock_reservations_warehouse_id_foreign: (warehouse_id) 

## subcategories

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| category_id | bigint(20) unsigned | no |  |
| name | varchar(120) | no |  |
| slug | varchar(140) | no |  |
| is_active | tinyint(1) | no | 1 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (category_id) -> categories(id) on delete restrict

Indexes:
- primary: (id) PRIMARY
- subcategories_category_id_slug_unique: (category_id, slug) UNIQUE

## subcategories

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| category_id | bigint(20) unsigned | no |  |
| name | varchar(120) | no |  |
| slug | varchar(140) | no |  |
| is_active | tinyint(1) | no | 1 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (category_id) -> categories(id) on delete restrict

Indexes:
- primary: (id) PRIMARY
- subcategories_category_id_slug_unique: (category_id, slug) UNIQUE

## swatch_requests

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(120) | no |  |
| phone | varchar(20) | no |  |
| city | varchar(80) | no |  |
| address_line | varchar(255) | no |  |
| requested_items | text | yes | NULL |
| status | varchar(12) | no | 'new' |
| reply | text | yes | NULL |
| replied_at | timestamp | yes | NULL |
| handled_by | bigint(20) unsigned | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (handled_by) -> users(id) on delete set null

Indexes:
- primary: (id) PRIMARY
- swatch_requests_handled_by_foreign: (handled_by) 
- swatch_requests_status_index: (status) 

## swatch_requests

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(120) | no |  |
| phone | varchar(20) | no |  |
| city | varchar(80) | no |  |
| address_line | varchar(255) | no |  |
| requested_items | text | yes | NULL |
| status | varchar(12) | no | 'new' |
| reply | text | yes | NULL |
| replied_at | timestamp | yes | NULL |
| handled_by | bigint(20) unsigned | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (handled_by) -> users(id) on delete set null

Indexes:
- primary: (id) PRIMARY
- swatch_requests_handled_by_foreign: (handled_by) 
- swatch_requests_status_index: (status) 

## users

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(255) | no |  |
| email | varchar(255) | no |  |
| phone | varchar(20) | yes | NULL |
| email_verified_at | timestamp | yes | NULL |
| password | varchar(255) | no |  |
| is_active | tinyint(1) | no | 1 |
| last_login_at | timestamp | yes | NULL |
| remember_token | varchar(100) | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |
| deleted_at | timestamp | yes | NULL |

Indexes:
- primary: (id) PRIMARY
- users_email_unique: (email) UNIQUE
- users_phone_unique: (phone) UNIQUE

## users

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(255) | no |  |
| email | varchar(255) | no |  |
| phone | varchar(20) | yes | NULL |
| email_verified_at | timestamp | yes | NULL |
| password | varchar(255) | no |  |
| is_active | tinyint(1) | no | 1 |
| last_login_at | timestamp | yes | NULL |
| remember_token | varchar(100) | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |
| deleted_at | timestamp | yes | NULL |

Indexes:
- primary: (id) PRIMARY
- users_email_unique: (email) UNIQUE
- users_phone_unique: (phone) UNIQUE

## variant_stocks

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | no |  |
| warehouse_id | bigint(20) unsigned | no |  |
| quantity_suits | int(10) unsigned | no | 0 |
| low_stock_threshold | int(10) unsigned | no | 5 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (variant_id) -> product_variants(id) on delete cascade
- (warehouse_id) -> warehouses(id) on delete restrict

Indexes:
- primary: (id) PRIMARY
- variant_stocks_variant_id_warehouse_id_unique: (variant_id, warehouse_id) UNIQUE
- variant_stocks_warehouse_id_foreign: (warehouse_id) 

## variant_stocks

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| variant_id | bigint(20) unsigned | no |  |
| warehouse_id | bigint(20) unsigned | no |  |
| quantity_suits | int(10) unsigned | no | 0 |
| low_stock_threshold | int(10) unsigned | no | 5 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (variant_id) -> product_variants(id) on delete cascade
- (warehouse_id) -> warehouses(id) on delete restrict

Indexes:
- primary: (id) PRIMARY
- variant_stocks_variant_id_warehouse_id_unique: (variant_id, warehouse_id) UNIQUE
- variant_stocks_warehouse_id_foreign: (warehouse_id) 

## warehouses

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(120) | no |  |
| code | varchar(20) | no |  |
| city | varchar(80) | yes | NULL |
| address | varchar(255) | yes | NULL |
| is_active | tinyint(1) | no | 1 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- primary: (id) PRIMARY
- warehouses_code_unique: (code) UNIQUE

## warehouses

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| name | varchar(120) | no |  |
| code | varchar(20) | no |  |
| city | varchar(80) | yes | NULL |
| address | varchar(255) | yes | NULL |
| is_active | tinyint(1) | no | 1 |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Indexes:
- primary: (id) PRIMARY
- warehouses_code_unique: (code) UNIQUE

## wholesale_inquiries

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| business_name | varchar(160) | no |  |
| contact_name | varchar(120) | no |  |
| phone | varchar(20) | no |  |
| email | varchar(160) | yes | NULL |
| city | varchar(80) | no |  |
| expected_monthly_suits | int(10) unsigned | yes | NULL |
| message | text | yes | NULL |
| note | text | yes | NULL |
| status | varchar(12) | no | 'new' |
| handled_by | bigint(20) unsigned | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (handled_by) -> users(id) on delete set null

Indexes:
- primary: (id) PRIMARY
- wholesale_inquiries_handled_by_foreign: (handled_by) 
- wholesale_inquiries_status_index: (status) 

## wholesale_inquiries

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| business_name | varchar(160) | no |  |
| contact_name | varchar(120) | no |  |
| phone | varchar(20) | no |  |
| email | varchar(160) | yes | NULL |
| city | varchar(80) | no |  |
| expected_monthly_suits | int(10) unsigned | yes | NULL |
| message | text | yes | NULL |
| note | text | yes | NULL |
| status | varchar(12) | no | 'new' |
| handled_by | bigint(20) unsigned | yes | NULL |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (handled_by) -> users(id) on delete set null

Indexes:
- primary: (id) PRIMARY
- wholesale_inquiries_handled_by_foreign: (handled_by) 
- wholesale_inquiries_status_index: (status) 

## wishlists

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | no |  |
| product_id | bigint(20) unsigned | no |  |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (product_id) -> products(id) on delete cascade
- (user_id) -> users(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- wishlists_product_id_foreign: (product_id) 
- wishlists_user_id_product_id_unique: (user_id, product_id) UNIQUE

## wishlists

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint(20) unsigned | no |  |
| user_id | bigint(20) unsigned | no |  |
| product_id | bigint(20) unsigned | no |  |
| created_at | timestamp | yes | NULL |
| updated_at | timestamp | yes | NULL |

Foreign keys:
- (product_id) -> products(id) on delete cascade
- (user_id) -> users(id) on delete cascade

Indexes:
- primary: (id) PRIMARY
- wishlists_product_id_foreign: (product_id) 
- wishlists_user_id_product_id_unique: (user_id, product_id) UNIQUE
