# ARCHITECTURE.md

## Routes

### Public (no auth)
| Route | Page | Description |
|---|---|---|
| / | LandingPage | Hero, benefits, gallery, CTA to constructor |
| /constructor | ConstructorPage | Chest builder form (details + contacts) |
| /thank-you | ThankYouPage | Order confirmation, order number displayed |

### Admin (auth required, admin role)
| Route | Page | Description |
|---|---|---|
| /admin/login | LoginPage | Admin email/password login |
| /admin | DashboardPage | Stats overview: new orders, total clients, revenue |
| /admin/orders | OrdersPage | All orders list with filters and search |
| /admin/orders/:id | OrderDetailPage | Single order: details, status changes, message thread |
| /admin/clients | ClientsPage | All clients list with filters |
| /admin/clients/:id | ClientDetailPage | Client info, their orders, notes |

## Order Statuses (in order)
1. new — just submitted from constructor
2. awaiting_price — waiting for admin to set price
3. price_sent — admin sent price to client
4. order_confirmed — client confirmed the order
5. awaiting_payment — waiting for client payment
6. in_production — chest is being crafted
7. awaiting_shipping — production done, waiting to ship
8. shipped — sent to client
9. received — client confirmed delivery

## Client Statuses
- lead — submitted form but no confirmed order
- client — has at least one confirmed/paid order
- inactive — no activity for 90+ days

## Constructor Fields (chest builder form)
### Chest Details:
- Chest type (dropdown: small / medium / large / custom)
- Wood type (dropdown: oak / pine / walnut / cherry)
- Color/finish (dropdown: natural / dark / white / custom)
- Engraving text (optional, max 50 chars)
- Special requests (textarea, optional)

### Contact Details:
- Full name (required)
- Phone (required)
- Email (required)
- City (required)
- Preferred contact method (phone / email / messenger)
- How did you find us? (google / instagram / referral / other)

### Hidden Fields (auto-captured):
- utm_source (from URL)
- utm_medium (from URL)
- utm_campaign (from URL)
- submitted_at (timestamp)

## Data Flow
- Landing page → Constructor form → Supabase (orders + clients table)
- Admin panel → Services → Supabase (read/write with RLS)
- Analytics: Google Analytics 4 embedded via script tag, UTM params saved to DB

## Zustand Stores
- useAuthStore — admin auth state
- useOrderStore — orders list, filters, current order
- useClientStore — clients list, filters
- useUIStore — sidebar state, modals, toasts

## Folder Structure
- src/components/landing/ — Landing page sections (Hero, Benefits, Gallery, CTA)
- src/components/constructor/ — Form steps, field groups
- src/components/admin/ — Admin-specific components (OrderTable, ClientTable, StatusBadge, MessageThread)
- src/components/shared/ — Button, Input, Select, Modal, Badge, Toast
- src/components/layout/ — PublicLayout, AdminLayout, Sidebar, Header
