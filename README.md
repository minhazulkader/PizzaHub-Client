# PizzaHub — Client

A modern, responsive pizza ordering platform built with Next.js. Customers can explore pizzas and place orders, vendors can manage their menus and orders, and administrators can manage the platform.

**Live Website:** https://pizzahub-bd.vercel.app

## Features

- **Explore Menu:** Browse approved pizzas with search, category and location filters, price sorting, and pagination.
- **Pizza Details:** View pizza images and details before placing an order.
- **Authentication:** Secure email/password and Google sign-in with role-based access.
- **Customer Dashboard:** Track orders, view order history, cancel pending orders, and manage profile settings.
- **Vendor Dashboard:** Manage restaurant information, create and update menu items, upload images, and handle customer orders.
- **Premium Membership:** Vendors can upgrade to Premium through a secure Stripe Checkout payment.
- **Admin Dashboard:** Manage users, moderate menu items, monitor platform statistics, and view transactions.
- **Theme Support:** Switch between dark and light modes.
- **Responsive Design:** Optimized for mobile, tablet, and desktop screens.

## Tech Stack

| Category | Technologies |
|---|---|
| Framework | Next.js 16, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4, ShadCN UI |
| Authentication | Better Auth |
| Database | MongoDB |
| Charts | Recharts |
| Animation | Motion |
| Notifications | Sonner |
| Validation | Zod |
| Icons | Lucide React |

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm
- MongoDB database
- Running PizzaHub Express API server

### Installation

```bash
git clone https://github.com/minhazulkader/PizzaHub-Client.git
cd PizzaHub-Client
npm install
```

Create a `.env.local` file in the project root using `.env.example` as a reference.

Configure the required environment variables:

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Express API base URL |
| `BETTER_AUTH_SECRET` | Better Auth secret |
| `BETTER_AUTH_URL` | Client application URL |
| `MONGODB_URI` | MongoDB connection URI |
| `MONGODB_DB_NAME` | Database name |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `AUTH_JWT_ISSUER` | JWT issuer |
| `AUTH_JWT_AUDIENCE` | JWT audience |

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production build:

```bash
npm run build
npm start
```

## Project Structure

```text
clients/
├── public/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   ├── api/
│   │   └── payment/
│   ├── components/
│   ├── hooks/
│   └── lib/
├── .env.example
├── package.json
└── README.md
```

## Authentication & API Integration

Better Auth handles authentication on the client application. After signing in, the client obtains a short-lived JWT and includes it in requests to the Express API.

The server independently verifies each token and applies role-based authorization. Business data and operations are handled by the backend.

## Additional Features

- Dark and light theme support with saved preferences.
- Order status timeline showing the progress of customer orders.

## Related Repository

**Backend:** [PizzaHub Server](https://github.com/minhazulkader/PizzaHub-Server)

## Deployment

The client application is deployed on Vercel. Configure the required environment variables in the hosting dashboard before deployment.

Never commit `.env.local` or expose authentication, database, or OAuth credentials in the repository.
