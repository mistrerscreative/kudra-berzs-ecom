# RULES.md — Development Rules

## Code Quality
- No console.log in production. Use a logger utility.
- No hardcoded strings. Use constants.
- No inline styles. Tailwind only.
- No business logic in components. Extract to hooks/services.
- Prices stored in cents (integer). Format with utils for display.
- Max 150 lines per component.

## Landing Page (Public)
- Must be fast. No unnecessary JS.
- Constructor form must validate before submit.
- Phone and email are required fields.
- After submit: show ThankYouPage, create order with status "new".
- Track UTM params from URL (?utm_source=instagram) and save with order.

## Admin Panel
- All /admin/* routes require authentication.
- Admin login via Supabase email/password auth.
- Admin can only be created manually in Supabase (no public registration for admin).
- Every list view must have: search, filter by status, sort by date.
- Every status change must be logged with timestamp.

## Security
- No API keys in frontend code.
- Supabase RLS on every table.
- Admin role check on all admin queries.
- Sanitize all user inputs from constructor form.

## Accessibility
- Semantic HTML.
- All forms have labels.
- All images have alt text.
- Keyboard navigation works.
