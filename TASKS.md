# TASKS.md — Development Roadmap

## Phase 1 — Foundation
- [x] Init Vite + React 19 + TypeScript
- [x] Install all deps (Tailwind 4, Zustand, React Router 7, Supabase JS)
- [x] Configure Tailwind, tsconfig, vite config
- [x] Create Supabase client (src/services/supabaseClient.ts)
- [x] Set up routing: public routes + admin routes
- [x] Create layouts: PublicLayout, AdminLayout (with sidebar)
- [x] Create Zustand stores: auth, orders, clients, UI
- [x] Create shared components: Button, Input, Select, Modal, Badge, Toast
- [x] Set up .env.example and .gitignore

## Phase 2 — Landing Page
- [ ] Hero section
- [ ] Benefits section
- [ ] Gallery section
- [ ] CTA section (link to constructor)
- [ ] Footer with contacts
- [ ] Mobile responsive
- [ ] Google Analytics 4 embed + UTM capture utility

## Phase 3 — Constructor (Chest Builder)
- [ ] Constructor form page with all fields from ARCHITECTURE.md
- [ ] Form validation (required fields, email format, phone format)
- [ ] UTM params auto-capture from URL
- [ ] Submit: create client + order in Supabase
- [ ] ThankYou page showing order number
- [ ] Loading and error states

## Phase 4 — Admin Auth
- [ ] Admin login page (email/password via Supabase)
- [ ] Auth store + session persistence
- [ ] Protected route wrapper (redirect to login if not admin)
- [ ] Logout functionality

## Phase 5 — Admin: Orders
- [ ] Orders list page with table
- [ ] Filter by status, search by order number / client name
- [ ] Sort by date (newest first default)
- [ ] Order detail page: all order info
- [ ] Status change dropdown with confirmation
- [ ] Status change history log display
- [ ] Message thread per order (admin can add notes/messages)
- [ ] Quoted price / final price input

## Phase 6 — Admin: Clients
- [ ] Clients list page with table
- [ ] Filter by status, search by name/email/phone
- [ ] Client detail page: info + all their orders
- [ ] Admin notes per client
- [ ] Client status auto-update based on order status

## Phase 7 — Admin: Dashboard
- [ ] Total orders count (by status)
- [ ] New orders today / this week / this month
- [ ] Total clients count (by status)
- [ ] Revenue (sum of final_price for paid+ orders)
- [ ] Traffic sources breakdown (from orders.utm_source)
- [ ] Simple bar/pie charts (use recharts or chart.js)

## Phase 7.5 — Purchases & Fixes (2026-03-24)
- [x] Fix checkout purchase form (remove .select() after anon insert)
- [x] Fix product detail page images (remove broken fade-in animation)
- [x] Fix purchases RLS policies (use auth_role() for SELECT/UPDATE/DELETE)
- [x] Redesign admin Purchases page (KPI metrics, status pipeline, table view, improved cards)
- [x] Redesign admin Orders page (KPI metrics, status pipeline, result count)

## Phase 7.6 — AI Branch-to-Lamp Photo Studio (2026-12-05)
- [x] Add multimodal Nano Banana 2 (`gemini-3.1-flash-image-preview`) branch-to-lamp pipeline in `src/services/aiGeneration.service.ts` + server fallback `api/generate-lamp-photo.js`
- [x] Create `src/components/admin/LampPhotoStudioModal.tsx` (camera/library upload, antique lightbulbs + count, LED strip length + suspension cord length, white/transparent PNG cutout, multi-angle studio generation)
- [x] Wire AI Photo Studio launch buttons on every item card, list row, and Images section in `src/pages/admin/ItemsPage.tsx`
- [x] Build Limit Auction system (`supabase/migrations/043_limit_auctions.sql`, `src/services/auction.service.ts`, `/auction` Limit Auction Room with registered account gate, `/admin/auctions` single-product manager, `api/auction.js`, and main page banner after items in `public/kudra-landing.html`)
- [x] Add desktop human Account icon & monochrome mobile Sign In / Register button across all ORLUM pages (`public/orlum-i18n.js`, `src/components/layout/OrlumHeader.tsx`), move `/account` to native ORLUM layout, ensure `signUp` creates a `clients` row immediately, and highlight registered accounts in `/admin/clients`
- [x] Add **My Auction Bids** (`AuctionBidsTab.tsx`) and **My Reviews** (`ReviewsTab.tsx`) tabs to `/account` with live status pills, customer review submission straight to `/admin/reviews`, and `044_customer_own_reviews_select.sql` RLS policy
- [x] Add live Limit Auction countdown pill, public current last bid price, and direct **Bid Now →** CTA onto the featured piece card in `public/kudra-landing.html`, `public/collections.html`, and `public/piece.html` via `public/orlum-i18n.js`
- [x] Add one-click **Convert Winning Bid to Admin Order** (`convertWinningBidToOrder` in `src/services/auction.service.ts` + `/admin/auctions` Winning Bid card & per-bid ledger action) with automatic client linking, duplicate prevention, optional auction closure, and immediate visibility in `/admin/orders` and the collector's `/account` Orders tab

## Phase 8 — Polish
- [ ] Loading skeletons for all lists
- [ ] Toast notifications on actions
- [ ] Empty states for lists
- [ ] Error boundaries
- [ ] Mobile responsive admin (sidebar collapse)
- [ ] Write tests for services and utils

## Phase 9 — Database Setup
- [ ] Create all tables in Supabase SQL editor
- [ ] Set up RLS policies
- [ ] Create database triggers (order number, client status, updated_at)
- [ ] Seed sample data for testing
