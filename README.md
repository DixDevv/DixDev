# Dix Store

A premium luxury ecommerce platform — animated storefront plus a full admin
dashboard — built with Next.js 15, TypeScript, Tailwind CSS, Prisma, and
Framer Motion.

## Features

**Storefront**
- Animated hero, collections, trending / new / best-seller rails, offers,
  reviews, and a newsletter signup.
- Product pages with an image gallery, variants, wishlist, and reviews.
- Search, category and price filters, cart, and cash-on-delivery checkout.
- Prices in Egyptian pound (EGP / ج.م); per-governorate shipping at checkout.
- Light / dark mode and Arabic (RTL, default) / English (LTR) with a switcher.

**Local AI** (100% free, no external API)
- Semantic product search over a TF-IDF + cosine index built from the catalogue.
- "More like this" and homepage recommendations from the same index.
- A rule-based shopping assistant (bilingual) that answers about products,
  shipping, payment, and returns, and suggests products — no LLM, no API cost.
- One-click auto-generated bilingual product descriptions in the admin form.

**Admin** (`/admin`)
- Dashboard with revenue and order KPIs and charts.
- Product CRUD with quick row actions: edit, delete, and show/hide.
- Category management with quick show/hide, coupons, and review moderation.
- Site settings: store name, title, logo/favicon upload, contact, and socials.
- Appearance: primary/accent colors and corner radius with live preview.
- Homepage editor: hero, trust badges, value props, and newsletter copy.
- Shipping: editable per-governorate rates and free-shipping threshold.
- Order management with a `new → processing → shipping → completed` flow.
- Customer CRM with lifetime spend and order counts.

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v3 ·
Prisma 6 + SQLite · Framer Motion · Recharts · Zustand · next-themes.

## Getting started

Requires Node.js 18.18+ (Node 20 LTS recommended).

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
#    Then edit .env — at minimum set a strong AUTH_SECRET:
#    openssl rand -base64 32

# 3. Create the database schema and seed demo data
npm run db:push
npm run db:seed

# 4. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the storefront and
[http://localhost:3000/admin](http://localhost:3000/admin) for the dashboard.

### Demo admin login

The seed script creates one admin account:

| Email                 | Password    |
| --------------------- | ----------- |
| `admin@dixstore.com`  | `admin1234` |

Change these before deploying anywhere public.

## Scripts

| Script               | What it does                                          |
| -------------------- | ----------------------------------------------------- |
| `npm run dev`        | Start the dev server on port 3000.                    |
| `npm run build`      | Generate the Prisma client and build for production.  |
| `npm run start`      | Serve the production build.                           |
| `npm run lint`       | Run ESLint.                                            |
| `npm run typecheck`  | Type-check with `tsc --noEmit`.                        |
| `npm run db:push`    | Push the Prisma schema to the database.               |
| `npm run db:seed`    | Seed demo products, categories, customers, and admin. |
| `npm run db:reset`   | Force-reset the schema and re-seed from scratch.      |
| `npm run db:studio`  | Open Prisma Studio to browse the data.                |

## Project structure

```
prisma/            Prisma schema and seed script
src/
  app/
    (shop)/        Storefront routes
    admin/         Admin dashboard (server-guarded layout)
    api/admin/     Admin API routes (each guarded by requireAdmin)
  components/      UI, storefront, and admin components
  lib/             db, auth, session, queries, types, utils
```

## Security notes

- Admin session cookies are HMAC-SHA256 signed (`dix_admin`, httpOnly,
  `secure` in production, 7-day expiry).
- `middleware.ts` is a fast cookie-presence gate at the edge. The real
  authentication boundary is `getSession()` in the admin layout plus
  `requireAdmin()` on every mutating admin API route.
- Passwords are hashed with `scrypt`. Secrets live in `.env`, which is
  gitignored — never commit real credentials.

## Deployment

1. Set a strong `AUTH_SECRET` (`openssl rand -base64 32`) in the host's
   environment.
2. Set `NEXT_PUBLIC_SITE_URL` to your public origin (e.g.
   `https://dixstore.online`) so metadata, canonical URLs, and OpenGraph
   resolve correctly.
3. For production, point `DATABASE_URL` at a managed database (e.g. Postgres)
   and update `prisma/schema.prisma`'s `datasource` provider to match, then run
   `npm run db:push`.
4. Change the seeded admin password before exposing the dashboard publicly.
5. Build and serve:

   ```bash
   npm run build
   npm run start
   ```
