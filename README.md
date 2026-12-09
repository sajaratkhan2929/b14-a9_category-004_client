# WedPlan: Wedding Planning Platform 

WedPlan is a role-based wedding planning platform. Customers discover wedding services and send booking requests. Vendors publish services and manage requests, and can upgrade to Premium for unlimited services. Admins manage users, review services and monitor payments.

This repository is the **client** (Next.js). The API lives in the server repository.

- **Live site:** https://b14-a9-category-004-client.vercel.app
- **Client repository:** https://github.com/sajaratkhan2929/b14-a9_category-004_client
- **Server repository:** https://github.com/sajaratkhan2929/b14-a9_category-004_server
- **Live API:** https://b14-a9-category-004-server.vercel.app

## Important Features

**Customer**
- Browse approved services with search, category and location filters, and price sorting
- View service details with an image gallery and vendor information
- Send booking requests, track status, and cancel pending requests

**Vendor**
- Create, update, delete and activate/deactivate services (image upload via ImgBB)
- Accept or reject booking requests
- Free plan: up to 3 active services. Premium plan: unlimited services and a Premium badge
- Stripe Checkout subscription, activated only after a verified webhook event

**Admin**
- Manage users (search, filter by role, block and unblock)
- Approve, reject and delete services
- View platform statistics and payment transactions (read-only)

**General**
- Better Auth (email and password, Google login), JWT-secured API calls
- Role-based dashboards with server-side role checks
- Fully responsive design, toast notifications, loading and error states, Motion animations

## Technology Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui (Base UI), Better Auth, MongoDB, Motion (Framer Motion), ImgBB, Stripe Checkout (via the server), Vercel

## Installation

```bash
git clone https://github.com/sajaratkhan2929/b14-a9_category-004_client.git
cd b14-a9_category-004_client
npm install
```

Copy `.env.example` to `.env.local` and fill in the values (see below).

## How to Run Locally

1. Start the server first (see the server repository README). It runs on `http://localhost:5000`.
2. In this repository:

```bash
npm run dev
```

Open http://localhost:3000.

Production build check:

```bash
npm run build
```

## Environment Variables

Create `.env.local` (never commit it):

|         Variable        |                        Description                           |
|-------------------------|--------------------------------------------------------------|
| `NEXT_PUBLIC_API_URL`   |        Server URL, for example `http://localhost:5000`       |
| `MONGODB_URI`           |     MongoDB connection string (same database as the server)  |
| `DB_NAME`               |     Database name, for example `wedplan`                     |
| `BETTER_AUTH_SECRET`    |            Long random secret for Better Auth                |
| `BETTER_AUTH_URL`       |      Client URL, for example `http://localhost:3000`         |
| `GOOGLE_CLIENT_ID`      |             Google OAuth client ID                           |
| `GOOGLE_CLIENT_SECRET`  |            Google OAuth client secret                        |
| `IMGBB_API_KEY`         |    ImgBB API key (used only on the server side of Next.js)   |

## Required Application URLs

- Google OAuth authorized redirect URI: `{BETTER_AUTH_URL}/api/auth/callback/google`
- Better Auth JWKS (used by the API to verify tokens): `{BETTER_AUTH_URL}/api/auth/jwks`

## Deployment

Deployed on Vercel. Set every variable above in the Vercel project settings, and make sure `BETTER_AUTH_URL` is the exact live client address .

## Admin Access

Admin accounts cannot be created through public sign-up. The admin credentials are provided in the assignment submission form.