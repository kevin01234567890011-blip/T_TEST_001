# Alder & Ash — a ten-item general store

A small full-stack e-commerce app: public catalog, cookie-based basket,
Supabase Auth with CUSTOMER / ADMIN roles, cash-on-delivery checkout,
customer order tracking with self-serve cancellation, and an admin back office.

## Stack

- React + TypeScript + Vite (SPA; routes mirror the spec: `/`, `/product/:id`,
  `/login`, `/user/:id`, `/orders`, `/checkout`, `/admin`)
- Tailwind CSS
- Supabase (PostgreSQL + Auth) via `@supabase/supabase-js` — no ORM
- React Hook Form + Zod (`@hookform/resolvers`) for forms and validation

## Running

```bash
npm install
npm run dev      # local development
npm run build    # production build (dist/)
```

## Supabase setup

1. Create a project at supabase.com.
2. Run `supabase/schema.sql` in the SQL editor — it creates the enums, tables
   (`profiles`, `products`, `orders`, `order_items`), the new-user trigger that
   always provisions a **CUSTOMER** profile, RLS policies, and the 10-product catalog.
3. Copy `.env.example` to `.env` and fill in your URL + anon key.
4. Promote one auth user to ADMIN:

```sql
update public.profiles set role = 'ADMIN' where email = 'you@shop.com';
```

When no credentials are configured, the app falls back to an in-browser store
that mirrors the same schema, so the static build is fully explorable:

| Role     | Email                      | Password    |
| -------- | -------------------------- | ----------- |
| Admin    | `admin@alderandash.shop`   | `admin1234` |
| Customer | `customer@alderandash.shop`| `customer1234`|

## Behavior notes

- Registrations always create **CUSTOMER** accounts; the admin role is never selectable.
- The cart lives in a browser cookie (`alderash.cart`) — there is no cart table.
- Orders are created as `PENDING`; customers can cancel only their own pending
  orders; admins can move any order through `PENDING → CONFIRMED → SHIPPED →
  DELIVERED` (or `CANCELLED`).
- `unit_price` on order items snapshots the price at purchase time.
- Payment is cash on delivery only — no gateways, by design.

## Project layout

```
src/
  lib/        api.ts (Supabase + demo fallback), types, cart cookie, client
  context/    auth, cart, toast providers
  components/ layout, icons, ui primitives
  pages/      Home, ProductDetail, Login, Profile, Orders, Checkout, Admin
supabase/     schema.sql (tables, RLS, triggers, seed)
```
