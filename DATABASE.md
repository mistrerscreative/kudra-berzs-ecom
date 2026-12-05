# DATABASE.md — Supabase Schema

## Tables

### clients
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK, default gen_random_uuid() |
| full_name | text | not null |
| phone | text | not null |
| email | text | not null |
| city | text | not null |
| preferred_contact | text | 'phone' / 'email' / 'messenger' |
| source | text | 'google' / 'instagram' / 'referral' / 'other' |
| status | text | 'lead' / 'client' / 'inactive', default 'lead' |
| notes | text | nullable, admin notes |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | |

### orders
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| order_number | text | unique, auto-generated (e.g. CH-20250311-001) |
| client_id | uuid | FK -> clients.id |
| status | text | default 'new' |
| chest_type | text | small / medium / large / custom |
| wood_type | text | oak / pine / walnut / cherry |
| color_finish | text | natural / dark / white / custom |
| engraving_text | text | nullable |
| special_requests | text | nullable |
| quoted_price | integer | nullable, in cents, set by admin |
| final_price | integer | nullable, in cents |
| utm_source | text | nullable |
| utm_medium | text | nullable |
| utm_campaign | text | nullable |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | |

### order_status_history
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| order_id | uuid | FK -> orders.id |
| from_status | text | nullable (null for first entry) |
| to_status | text | not null |
| changed_by | uuid | FK -> auth.users (admin who changed it) |
| note | text | nullable |
| created_at | timestamptz | default now() |

### order_messages
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| order_id | uuid | FK -> orders.id |
| sender_type | text | 'admin' or 'system' |
| sender_id | uuid | nullable, FK -> auth.users |
| message | text | not null |
| created_at | timestamptz | default now() |

### chest_templates (optional, for admin to manage constructor options)
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| category | text | 'chest_type' / 'wood_type' / 'color_finish' |
| label | text | display name |
| value | text | form value |
| price_modifier | integer | in cents, nullable |
| is_active | boolean | default true |
| sort_order | integer | |

## RLS Policies
- clients: Only admin can read/write. Public can insert (for constructor form submission via anon key with insert-only policy).
- orders: Only admin can read/update. Public can insert (constructor submission).
- order_status_history: Only admin can read/insert.
- order_messages: Only admin can read/insert.
- chest_templates: Anyone can read active templates. Only admin can modify.

## Database Functions (Supabase SQL)
- generate_order_number() — trigger on orders insert, generates CH-YYYYMMDD-NNN format
- update_client_status() — trigger: when order status changes to 'order_confirmed', update client status to 'client'
- auto_updated_at() — trigger on update for any table with updated_at column
