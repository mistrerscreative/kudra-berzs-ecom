# STACK.md — Technology Stack & Dependencies

## Core Dependencies
| Package | Purpose | Version |
|---|---|---|
| react | UI framework | ^19.x |
| react-dom | DOM rendering | ^19.x |
| react-router-dom | Client routing | ^7.x |
| typescript | Type safety | ^5.x |
| vite | Build tool & dev server | ^6.x |
| tailwindcss | Utility-first CSS | ^4.x |
| zustand | State management | ^5.x |
| @supabase/supabase-js | Backend client | ^2.x |
| stripe | Payment processing (server) | latest |
| @stripe/react-stripe-js | Stripe React components | latest |
| @stripe/stripe-js | Stripe browser client | latest |

## Dev Dependencies
| Package | Purpose |
|---|---|
| vitest | Unit testing |
| @testing-library/react | Component testing |
| @testing-library/jest-dom | DOM matchers |
| eslint | Linting |
| prettier | Code formatting |
| @types/react | React type definitions |
| @types/react-dom | React DOM type definitions |

## Environment Variables (.env)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

## External Services
- Supabase: Auth + PostgreSQL + Storage + Edge Functions
- Stripe: Payments and subscriptions
- Vercel: Hosting and serverless functions
