# Storefront — Next.js E‑commerce

A complete, self‑contained online store that drops onto **Vercel**: product
catalogue with instant search, a persistent shopping cart, on‑site checkout with
a **swappable payment gateway**, order‑confirmation emails to buyer + admin, and
a password‑protected **admin panel** for managing products and viewing orders.

- **Stack:** Next.js 15 (App Router) · TypeScript · Prisma · Neon Postgres ·
  Tailwind CSS · Resend (email)
- **No PHP/MySQL server needed** — everything runs as serverless functions on
  Vercel's free tier.

---

## 1. What you get

| Requirement | Where it lives |
| --- | --- |
| Product database + admin CRUD (no code) | `/admin/products`, `prisma/schema.prisma` |
| Front‑end catalogue with thumbnails & real‑time prices | `/` (`src/components/Catalogue.tsx`) |
| Instant, partial‑match search | `Catalogue.tsx` (client) + `/api/search` (server) |
| Persistent cart with live subtotals/tax/shipping | `src/components/CartProvider.tsx`, `src/lib/pricing.ts` |
| On‑site checkout (no redirect) | `/checkout`, `/api/checkout` |
| Swappable custom payment gateway | `src/lib/payment/` |
| Order confirmation page + emails (buyer & admin) | `/order/[id]`, `src/lib/email.ts` |
| Admin: view/fulfil orders | `/admin/orders` |

Your existing static HTML/CSS pages can be dropped into `public/` or ported into
components — the storefront is fully responsive and uses Tailwind, so it slots in
next to hand‑coded markup.

---

## 2. Local setup (5 minutes)

### Prerequisites
- Node.js 18.18+ (Node 20 recommended)
- A free **Neon** Postgres database → <https://neon.tech>

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
cp .env.example .env
#    then open .env and fill in DATABASE_URL / DIRECT_URL from Neon,
#    plus ADMIN_PASSWORD and ADMIN_SESSION_SECRET (see below).

# 3. Create the database tables
npm run db:push

# 4. (Optional) Load the demo catalogue
npm run db:seed

# 5. Start the dev server
npm run dev
```

Open <http://localhost:3000> for the store and
<http://localhost:3000/admin> for the admin panel.

### Generating secrets

```bash
# A strong session secret:
openssl rand -base64 32
```

Put that value in `ADMIN_SESSION_SECRET`, and choose any password for
`ADMIN_PASSWORD` — that's what you'll type on the admin login screen.

---

## 3. Environment variables

All of these are set in `.env` for local dev **and** in
**Vercel → Project → Settings → Environment Variables** for production.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | Neon **pooled** connection string (host contains `-pooler`). |
| `DIRECT_URL` | ✅ | Neon **unpooled** string, used for migrations only. |
| `ADMIN_PASSWORD` | ✅ | Password for the `/admin` login. |
| `ADMIN_SESSION_SECRET` | ✅ | ≥32‑char random string signing the admin cookie. |
| `RESEND_API_KEY` | optional | Enables real emails. If unset, emails are logged. |
| `EMAIL_FROM` | optional | "From" address for emails (verified Resend domain). |
| `ADMIN_EMAIL` | optional | Where new‑order notifications are sent. |
| `NEXT_PUBLIC_STORE_NAME` | optional | Store name shown in the UI. |
| `NEXT_PUBLIC_SITE_URL` | optional | Public base URL (auto on Vercel). |

---

## 4. Deploy to Vercel

1. Push this project to a GitHub/GitLab repo.
2. In Vercel, **Add New → Project** and import the repo. Framework preset
   auto‑detects **Next.js** — leave the build settings as they are (the build
   command already runs `prisma generate`).
3. Add all required environment variables (section 3) for the **Production**
   (and Preview) environments.
4. Click **Deploy**.
5. **One‑time DB setup** — after the first deploy, create the tables. Easiest
   way, run locally against the production DB:

   ```bash
   # with your PRODUCTION DATABASE_URL/DIRECT_URL in .env:
   npm run db:push
   npm run db:seed   # optional demo data
   ```

   (Or use `npx prisma migrate deploy` if you prefer migrations.)

That's it — your store is live. Re‑deploys happen automatically on every push.

> **Tip:** Neon's free tier is serverless and pairs perfectly with Vercel. Use
> the **pooled** connection string for `DATABASE_URL` so serverless functions
> don't exhaust connections.

---

## 5. Plugging in the real payment gateway

Checkout talks only to the adapter in
[`src/lib/payment/gateway.ts`](src/lib/payment/gateway.ts). Right now it uses a
built‑in **mock** gateway so you can test the full flow. When your provider's API
docs arrive:

1. Create `src/lib/payment/yourprovider.ts` implementing the `PaymentGateway`
   interface (`charge()` returns `{ success, transactionId }`).
2. Change the one line in `getGateway()` to return your class.

Nothing else changes — checkout stays fully on‑site. See
[`docs/ADMIN_GUIDE.md`](docs/ADMIN_GUIDE.md) and the comments in that file for a
worked example.

**Test cards (mock gateway):**
- `4242 4242 4242 4242` → approved
- `4000 0000 0000 0002` → declined
- any future expiry, any 3‑digit CVC

---

## 6. Managing the store

See **[docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md)** for a plain‑English walkthrough
of adding/editing/retiring products and viewing/fulfilling orders.

---

## 7. Project structure

```
prisma/
  schema.prisma        # Product / Order / OrderItem models
  seed.ts              # demo catalogue
src/
  app/
    page.tsx           # storefront catalogue
    products/[slug]/   # product detail
    checkout/          # checkout page
    order/[id]/        # order confirmation (receipt)
    admin/             # dashboard, products, orders (auth-protected)
    api/
      checkout/        # create order + charge + emails
      search/          # server-side search
      admin/           # login/logout + product & order management
  components/          # UI (cart, product cards, admin forms…)
  lib/
    prisma.ts          # DB client
    pricing.ts         # tax + shipping rules (edit these)
    payment/           # swappable gateway adapter + mock
    email.ts           # Resend + fallback
    auth.ts            # admin session
  middleware.ts        # protects /admin and /api/admin
```

---

## 8. Security notes

- Prices, tax and shipping are **recomputed on the server** at checkout from the
  database — a tampered client price can never change what's charged.
- **Card details are never stored** — they're passed to the gateway and
  discarded.
- The admin area is protected by a signed, httpOnly session cookie and enforced
  in middleware for both pages and admin APIs.
- Set a strong `ADMIN_PASSWORD` and a long random `ADMIN_SESSION_SECRET`.
```
