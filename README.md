# KŪDRA & BĒRZS — Latvia Mystery Forest Light Sculptures (Unified E-Commerce & AI Photo Studio)

Merged production application combining:
- **Front-end Storefront (`/`):** KŪDRA & BĒRZS Latvia Mystery Forest 1-of-1 wild forest wood light sculptures landing page, live-synced with Supabase `public.products` via `/api/catalog` (with automatic `catalog.json` fallback).
- **Full Admin & E-Commerce Backend (`/admin`):** Sundun-ecom React 19 + Supabase Auth/PostgreSQL/Storage + Stripe engine with Orders, Invoices, Private Viewings, Clients, Collections, Inventory, Roles, and **Admin → Items** featuring the **Nano Banana 2 Branch-to-Lamp AI Photo Studio**.
- **AI Product Photo Pipeline (`/api/generate-lamp-photo`):** Uses Google Gemini Image (`gemini-3.1-flash-image-preview` with automatic `gemini-2.5-flash-image` fallback) to remove backgrounds, polish/upscale raw wood branch photos, attach selectable antique Edison lightbulbs + LED strip length + braided suspension cord length, generate Hero-matched multi-angle studio photos (Pure White or Transparent PNG Cutout), and upload them directly to Supabase Storage (`design-images`).

## Deploy to Vercel (3 Environment Variables)

1. Import this repository on Vercel.
2. Add Environment Variables:
   - `VITE_SUPABASE_URL` — your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` — your Supabase anon public key
   - `GEMINI_API_KEY` — your Google AI Studio key (`AIza...`)
3. Run `supabase/migrations/042_kudra_berzs_products_seed.sql` once in the Supabase SQL Editor to seed all 9 Latvia Mystery Forest light sculptures (`collection = 'kudra-berzs'`).
4. Open `/` for the KŪDRA & BĒRZS storefront and `/admin` to sign in as Administrator and manage items with the Nano Banana 2 Branch-to-Lamp Studio.
