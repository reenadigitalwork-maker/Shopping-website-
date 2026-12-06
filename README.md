# Meridian — modern e-commerce store

A complete, production-shaped storefront built with **Next.js (App Router)**, **Tailwind CSS v4**,
**PostgreSQL + Drizzle ORM**, and **optional Supabase Auth**.

Meridian sells considered design objects (audio, home, carry, wear) with an editorial, warm-neutral
design language: a hero-led home page, filterable catalogue, quick-add product cards, a slide-over
cart, a full cart page, a checkout that writes real orders, order confirmation, and account pages
with order history.

---

## 1. What's included

| Area | Details |
| --- | --- |
| Home page | Editorial hero, animated ticker, 4 category tiles, featured edit, brand story, new arrivals, reviews, account CTA |
| Catalogue | `/products` with category, search (`?q=`) and sort; 14 seeded products |
| Product page | `/products/[slug]`, finish selector, quantity stepper, add to bag / buy now, details, related products |
| Cart | Persisted in `localStorage`, slide-over drawer on every page + full `/cart` page, promo codes |
| Checkout | `/checkout` — contact, address, delivery, mock payment. Prices **recalculated server-side** |
| Orders | `/order/[number]` confirmation + `/account` order history (signed-in users) |
| Auth | `/signup`, `/login`, `/account`, `POST /api/auth/logout` |
| Auth backends | Supabase Auth when keys exist, otherwise a Postgres credentials flow (scrypt + httpOnly session cookie) |
| Database | Drizzle schema + lazy catalogue seed: `users`, `sessions`, `products`, `orders`, `order_items` |

**Demo account:** `demo@meridian.store` / `meridian123` (created automatically on first login).
**Promo codes:** `MERIDIAN10` (10% off) and `WELCOME15` (15% off).

---

## 2. Folder structure

```
.
├── drizzle.config.ts            # Drizzle Kit config — reads DATABASE_URL from env
├── DEPLOY.md                    # GitHub push + Vercel/Supabase deploy guide
├── .github/workflows/ci.yml     # CI: schema push → typegen → tsc → build
├── next.config.ts               # remote images (images.pexels.com)
├── src
│   ├── app
│   │   ├── layout.tsx           # html shell, fonts, CartProvider, header/footer/drawer
│   │   ├── globals.css          # Tailwind v4 @theme design tokens + animations
│   │   ├── page.tsx             # home page
│   │   ├── products/
│   │   │   ├── page.tsx         # catalogue (filters/sort/search)
│   │   │   └── [slug]/page.tsx  # product detail
│   │   ├── cart/page.tsx        # full bag
│   │   ├── checkout/page.tsx    # checkout shell (server) + CheckoutForm (client)
│   │   ├── order/[number]/page.tsx
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── account/page.tsx
│   │   ├── not-found.tsx
│   │   └── api
│   │       ├── auth/login/route.ts
│   │       ├── auth/signup/route.ts
│   │       ├── auth/logout/route.ts
│   │       ├── checkout/route.ts    # validates cart against DB, creates order
│   │       └── health/route.ts
│   ├── components               # header, footer, cart provider/drawer, cards, forms, icons
│   ├── db
│   │   ├── index.ts             # Drizzle + pg pool
│   │   ├── schema.ts            # tables
│   │   ├── catalog.ts           # seed catalogue + editorial imagery
│   │   └── queries.ts           # data access + lazy seed
│   └── lib
│       ├── auth.ts              # scrypt hashing, sessions, demo user
│       ├── supabase.ts          # optional Supabase Auth client
│       ├── session-cookie.ts    # cookie helpers for route handlers
│       └── format.ts            # currency/date helpers, shipping + promo math
└── .env                         # DATABASE_URL (+ optional Supabase keys)
```

---

## 3. Run it step-by-step

### Step 1 — Install dependencies

```bash
npm install
```

### Step 2 — Configure the environment

`.env` already contains a working local URI:

```bash
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
```

Optional Supabase Auth (see section 4):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

### Step 3 — Create the tables

```bash
npx drizzle-kit push
```

`drizzle-kit` automatically uses `drizzle.config.ts`, which reads `DATABASE_URL` from the
environment — the same command works locally, in CI, and against your Supabase/Neon database.

This creates `users`, `sessions`, `products`, `orders` and `order_items`.
The catalogue seeds itself the first time a page reads products, so no separate seed
command is needed.

### Step 4 — Start the app

```bash
npm run dev      # http://localhost:3000
```

Production check:

```bash
npm run build
npm run start
```

### Step 5 — Try the flows

1. Open `/` → click a product → choose a finish → **Add to bag** (drawer opens).
2. `/cart` → apply `MERIDIAN10` → **Proceed to checkout**.
3. `/checkout` → fill contact + address → **Place order** → confirmation page with order number.
4. `/login` → **Use the demo account** → `/account` now lists the order you just placed.
5. `/signup` → create your own account (8+ character password) → order again and see it in history.

### Useful scripts

```bash
npm run dev        # dev server
npm run build      # production build
npm run start      # production server
npm run lint       # ESLint
npm run typecheck  # TypeScript
```

---

## 4. Supabase authentication

The app ships with **two interchangeable auth backends** behind the same API routes, so it works
without any external service while still supporting Supabase the moment you add keys.

1. Create a project at [supabase.com](https://supabase.com).
2. In **Project settings → API**, copy the **Project URL** and **anon public key**.
3. Add them to `.env` (or your host's environment variables):

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

4. In **Authentication → Providers**, keep **Email** enabled. For instant demo logins, turn
   *Confirm email* off; with it on, users must confirm before signing in.
5. Restart the server. The login page now shows `Auth provider · Supabase`.

How it works:

- `POST /api/auth/signup` and `POST /api/auth/login` call
  `supabase.auth.signUp` / `signInWithPassword` on the server (`src/lib/supabase.ts`).
- On success the profile is mirrored into the `users` table (`provider = 'supabase'`) and a local
  httpOnly session cookie is issued, so orders and account pages keep using PostgreSQL.
- If the two env vars are absent, the routes validate credentials against `users.password_hash`
  using Node's `scrypt` and still issue the same session cookie.

No keys are ever exposed to the browser: the Supabase client is only imported in route handlers.

---

## 5. API surface

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/signup` | `{ name, email, password }` → session cookie |
| `POST` | `/api/auth/login` | `{ email, password }` → session cookie |
| `POST` | `/api/auth/logout` | Clears session + cookie |
| `POST` | `/api/checkout` | `{ items: [{ slug, quantity }], promoCode, customer }` → `{ orderNumber }` |
| `GET` | `/api/health` | Liveness check |

Checkout never trusts client prices: line items are re-read from `products`, totals are recalculated
with `calculateTotals`, then the order and its items are written in one request.

---

## 6. Notes for going further

- **Payments:** the payment step is an intentional demo. Drop Stripe Elements into
  `src/components/checkout-form.tsx` and create a PaymentIntent in `/api/checkout` before inserting
  the order.
- **Stock:** `products.stock` is displayed; decrement it inside the checkout transaction when you
  add real fulfilment.
- **Images:** product photography is loaded from Pexels (remote patterns in `next.config.ts`).
  Replace the URLs in `src/db/catalog.ts` with your own CDN when you swap the catalogue.
- **Guest orders** are stored with `user_id = NULL`; signing in before checkout links them to the
  account so they appear in `/account`.

---

## 7. Deploy it live (GitHub + Vercel + Supabase)

The repository is push-ready: `.gitignore` keeps `.env` and build output out of git, and
`.github/workflows/ci.yml` runs schema push → typegen → typecheck → build on every push.

```bash
git remote add origin https://github.com/<you>/meridian-store.git
git branch -M main
git push -u origin main
```

Then import the repo on [Vercel](https://vercel.com/new) and set `DATABASE_URL` (plus the optional
Supabase keys) in the dashboard, and run `npx drizzle-kit push` once against that database.

**Full step-by-step walkthrough — database, Supabase Auth, env vars, live checklist and
troubleshooting — is in [`DEPLOY.md`](./DEPLOY.md).**
