# PizzaHub Clients (Next.js)

Next.js (App Router) frontend. Better Auth lives **only** here; every business
API call goes to the Express server with a short-lived JWT.

## Run

```bash
npm install
cp .env.example .env.local   # fill secrets/Mongo URI
npm run dev                  # http://localhost:3000
npm run build && npm start
```

## Environment (`.env.local`)

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Express base URL (`http://localhost:5000/api`) |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | Better Auth session/JWT signing config |
| `MONGODB_URI`, `MONGODB_DB_NAME` | Same DB as the server (Better Auth Mongo adapter, `usePlural: true` → `users`, …) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth (optional) |
| `AUTH_JWT_ISSUER`, `AUTH_JWT_AUDIENCE` | Must match server `AUTH_ISSUER`/`AUTH_AUDIENCE` |

## Architecture

- `src/lib/auth.ts` — Better Auth server: MongoDB adapter, email/password,
  Google OAuth, JWT plugin (EdDSA, issuer/audience, 15m), `nextCookies`.
  Public signup can never create `admin` (server hook + client validation);
  password rule (≥6, upper+lower) enforced in a `hooks.before` middleware.
- `src/app/api/auth/[...all]/route.ts` — the **only** Next.js API handler.
- `src/lib/auth-client.ts` — `jwtClient()` plugin; `getAccessToken()` calls
  `GET /api/auth/token`.
- `src/lib/api-client.ts` — centralized client: attaches `Bearer` JWT, JSON +
  multipart, throws `ApiClientError` with server message/status.
- `src/proxy.ts` — optimistic cookie check for `/dashboard/*`, `/menu/*`
  (real authorization is always Express-side).
- Pages: `(public)` home/browse/item-details, `(auth)` sign-in/sign-up,
  `(dashboard)` role dashboards, `payment/success|cancel`.

## Optional features implemented

1. **Dark/Light mode** — class-based theme (`hooks/use-theme.tsx`), persisted
   in `localStorage`, applied before paint by an inline script; toggle in navbar.
2. **Order Status Timeline** — `components/dashboard/order-timeline.tsx`,
   rendered from the order's real `statusHistory` on the customer order page.

## Challenge: advanced search

Browse Menu calls `GET /api/menu?search&category&location&sortBy&sortOrder&page&limit`
on Express; sorting/filtering/pagination happen server-side. See server README.

## Admin test account

Create any account, then set its role directly in MongoDB:
`db.users.updateOne({email:"you@example.com"},{$set:{role:"admin"}})`.
Never expose admin credentials in a repo.
