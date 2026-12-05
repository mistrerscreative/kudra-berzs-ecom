# CLAUDE.md — Project Instructions

## Project
E-commerce landing page with a chest constructor (custom chest builder).
Clients fill in details + contacts on the landing page.
Orders are managed manually through an admin panel.
No payments integration. No shipping integration. Prices are quoted manually by admin.

## Stack (locked)
- Frontend: React 19 + TypeScript + Vite
- UI: Tailwind CSS 4
- State: Zustand
- Routing: React Router 7
- Backend: Supabase (Auth, Database, Storage)
- Hosting: Vercel
- Analytics: Google Analytics 4 (external embed, not custom built)
- Testing: Vitest

## Two Sides of the App
1. PUBLIC SIDE (landing + constructor) — no auth required
2. ADMIN SIDE (/admin/*) — requires Supabase auth + admin role

## Rules
1. Read CLAUDE.md, RULES.md, ARCHITECTURE.md before any code.
2. Never install dependencies without asking.
3. TypeScript strict mode. No "any".
4. All Supabase calls in src/services/ only. Never in components.
5. All types in src/types/.
6. Reusable logic in src/hooks/.
7. Before generating code, list files you will create or modify.
8. Update TASKS.md after completing any task.
9. If unsure — ask, don't guess.

## Naming
- Components: PascalCase (OrderCard.tsx)
- Hooks: camelCase with "use" (useOrders.ts)
- Services: camelCase (orderService.ts)
- Types: PascalCase .types.ts (Order.types.ts)
- Stores: camelCase (useOrderStore.ts)

## Git
- Conventional commits: feat:, fix:, docs:, refactor:, chore:
