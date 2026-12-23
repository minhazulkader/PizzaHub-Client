# PizzaHub Clients (Next.js)

Next.js (App Router) frontend. Better Auth lives **only** here; every business
API call goes to the Express server with a short-lived JWT.

## Links

- Live website: TODO — update after deployment.
- Client repository: https://github.com/minhazulkader/PizzaHub-Client
- Server repository: https://github.com/minhazulkader/PizzaHub-Server

## Features

- Public home page: hero, featured approved pizzas (6 latest from the API),
  six category cards that deep-link into filtered Browse Menu, "Why Choose
  PizzaHub?" and "How PizzaHub Works" sections — animated with Motion
  (reduced-motion respected).
- Browse Menu with backend-driven search, category/location filters, price
  sorting and pagination (see Challenge note below), with loading, empty and
  error states.
- Private item details page (`/menu/[id]`) with image gallery and a customer
  order form (delivery date/address/message); redirect to sign-in when logged out.
- Email/password + Google authentication via Better Auth; role-aware
  post-login routing (customer/vendor/admin dashboards); public signup can
  never create an admin account.
- Customer dashboard: live order statistics, My Orders (cancel pending
  orders), order details with a visual **order status timeline**, profile settings.
- Vendor dashboard: live statistics with charts, restaurant profile stored on
  the user document, menu creation/editing with image upload + preview,
  menu management with approval statuses, customer order accept/reject,
  Free/Premium subscription management with Stripe Checkout hand-off.
- Admin dashboard: platform statistics with bar/pie charts, user management
  (search/filter/block/unblock), menu moderation (approve/reject/deactivate/
  delete), read-only transactions.
- Dark/light mode toggle (persisted), toast notifications, custom 404 and
  error pages, fully responsive layouts with a PizzaHub warm design system
  built on ShadCN UI components.

## Tech Stack & Packages

Runtime: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4,
Better Auth, MongoDB Node.js driver, Motion, Recharts, Sonner, Zod,
Lucide icons.

Dependencies (`dependencies` in `package.json`):

- `next@16.5.3`, `react@19.3.1`, `react-dom@19.3.1`
- `better-auth` (server auth, MongoDB adapter, JWT plugin)
- `mongodb` (Better Auth adapter connection)
- `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`,
  `@radix-ui/react-label`, `@radix-ui/react-select`, `@radix-ui/react-slot`,
  `@radix-ui/react-tabs` (ShadCN UI primitives)
- `motion`, `recharts`, `sonner`, `zod`, `lucide-react`
- `class-variance-authority`, `clsx`, `tailwind-merge` (styling utilities)

Dev dependencies: `typescript`, `tailwindcss` + `@tailwindcss/turbopack`,
`eslint` + `eslint-config-next`, `@types/node`, `@types/react`,
`@types/react-dom`.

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

1. **Dark/Light mode** — class-based theme (`src/hooks/use-theme.tsx`), persisted
   in `localStorage`, applied before paint by an inline script; toggle in navbar.
2. **Order Status Timeline** — `components/dashboard/order-timeline.tsx`,
   rendered from the order's real `statusHistory` on the customer order page.

## Challenge: advanced search

Browse Menu calls `GET /api/menu?search&category&location&sortBy&sortOrder&page&limit`
on Express; sorting/filtering/pagination happen server-side. See server README.

## Deployment

This app is a standard Next.js deployment (e.g. Vercel):

1. Set the project root directory to this repository (`clients/` standalone repo).
2. Framework preset: Next.js. Build command: `npm run build`; install command: `npm install`.
3. Configure **all** environment variables from the table above in the hosting
   dashboard (never commit `.env.local`):
   - `BETTER_AUTH_URL` = the deployed clients origin (e.g. `https://your-domain.example`)
   - `AUTH_JWT_ISSUER` = same value as `BETTER_AUTH_URL`
   - `AUTH_JWT_AUDIENCE` = same value as the server's `AUTH_AUDIENCE`
   - `NEXT_PUBLIC_API_URL` = deployed server origin + `/api` (e.g. `https://your-server.example/api`)
   - `MONGODB_URI`, `MONGODB_DB_NAME` = MongoDB Atlas (see below; same database as the server)
   - `BETTER_AUTH_SECRET` = a long random secret generated for production
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` = Google OAuth credentials, with the
     authorized redirect URI set to `https://your-domain.example/api/auth/callback/google`
4. Deploy, then verify:
   - `GET /` and `/browse-menu` return 200.
   - `GET https://your-domain.example/api/auth/jwks` returns a JWKS document
     (the server verifies Better Auth JWTs against this endpoint).
   - Hard-refreshing a private route (e.g. `/dashboard/customer`) while signed
     in keeps the session instead of redirecting to Sign In.

## MongoDB Atlas setup

Both applications must use the **same** Atlas database (Better Auth writes auth
records there; the server reads/writes the business collections).

1. Create a cluster in [MongoDB Atlas](https://cloud.mongodb.com) (free tier is fine).
2. **Database user:** under *Database Access*, create a database user with
   read/write permissions on the application database, and note its password.
3. **Network access:** under *Network Access*, add your current IP for local
   development. For deployed apps, allowlist the platform's egress IPs (or
   `0.0.0.0/0` only if you accept the broader exposure — prefer the narrowest rule that works).
4. **Connection URI:** under *Database → Connect → Drivers*, copy the SRV URI
   and set it as `MONGODB_URI` in both `clients/.env.local` and `server/.env`,
   e.g. `mongodb+srv://<db-user>:<db-password>@<cluster-host>/<db-name>?retryWrites=true&w=majority`.
   Set `MONGODB_DB_NAME` to the same database name in both apps (e.g. `pizzahub`).
   The database and collections are created automatically on first write
   (Better Auth adapter + server index initialization on startup).
5. Keep Atlas credentials only in environment files / hosting dashboards —
   never commit them.

## Admin test account

Create any account, then set its role directly in MongoDB:
`db.users.updateOne({email:"you@example.com"},{$set:{role:"admin"}})`.
Never expose admin credentials in a repo.
