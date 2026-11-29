# LinkMart Web

The web app for **LinkMart**, a marketplace that connects customers in Kenya with hospitality vendors (venues, caterers and event services) through request-to-book. Customers send booking requests; vendors accept or decline within 24 hours; once accepted, they message and arrange payment directly. LinkMart's only revenue is the vendor subscription.

This app talks to the LinkMart API (the backend repository). Browser calls go to `/api/*` on this origin and Next.js proxies them to the API, so the session cookie stays first-party.

## Stack

| Area | Tools |
|---|---|
| Framework | Next.js 15 (App Router, server components for the public catalogue), React 18, TypeScript |
| Styling | Tailwind CSS v4 with design tokens in `app/globals.css`, Poppins via `next/font`, Lucide icons |
| Data | Axios client (`app/lib/api/client.ts`) on the same-origin `/api` proxy; server fetches for SEO pages |
| Auth | Better Auth client (email + password, OTP verification, Google), route protection in `middleware.ts` |
| Forms | React Hook Form + Zod; client-side image resizing before upload |
| Feedback | react-hot-toast, skeleton loading states |

## Getting started

```bash
npm install
# .env.local
BACKEND_URL=http://localhost:4000     # the API origin (no trailing /api)
npm run dev                           # http://localhost:3000
```

`BACKEND_URL` is read at build time (rewrites) **and** at runtime (middleware session checks), so set it in both places when deploying.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run type-check` | TypeScript check |
| `npm run lint` | ESLint |

## Who uses it

| Role | Main screens |
|---|---|
| Visitors and customers | Store (`/store`) with search and categories, listing pages, request to book, My Bookings, Saved, Messages, My Profile |
| Vendors | Onboarding, Dashboard, Listings (create, edit, photos, availability calendar), Bookings (accept or decline), Messages, Analytics, Subscription, My Profile (business profile and account) |
| Administrators | Overview, Vendors, Customers, Bookings, Subscriptions and prices, Payments review, Revenue, Message reports, Categories |

## Project layout

```
app/
  (public)/        store, listing detail, booking request, auth screens, about
  (customer)/      customer dashboard, bookings, saved, profile
  (vendor)/        vendor dashboard, listings, bookings, analytics, subscription, settings, onboarding
  (admin)/         admin console
  (account)/       messages (shared by customers and vendors)
  components/
    layout/        NavBar, AppShell (signed-in shell), Sidebar (card + phone dock), Footer
    ui/            Button, Surface (Card, Notice, Badge, EmptyState, Table…), Dashboard (hero, stat cards, tabs)
    listings/ bookings/ availability/ messaging/ auth/ vendor/ admin/
  lib/             api client and endpoints, auth context, hooks, types, helpers
middleware.ts      redirects signed-out visitors away from protected areas
```

More detail: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Design

LinkMart green `#00831E` (header, primary actions), orange `#E08D35` (main call to action), page `#EBF2F7`, ink `#030207`, Poppins. Tokens live in `app/globals.css`; shared pieces in `app/components/ui/`. Signed-in areas use one shell: the green navbar, a floating sidebar card (collapses to icons on desktop, bottom dock on phones), green hero banners, stat cards and pill tabs.

## Behaviour worth knowing

- **One profile image per vendor.** The business logo is the account photo; uploading either updates both, and every avatar refreshes at once (`refreshProfile()` in `app/lib/hooks/useProfile.ts`).
- **Search** always opens results on `/store`, keeps the current category, and matches each word against title, description, place, category and business name.
- **Categories** show how many listings each contains; phones get a category skeleton while the store loads.
- **Uploads:** photos over 4.5 MB are resized in the browser to fit the API limit; upload errors are explained, not generic.
- **No booking payments:** prices are shown for guidance only; nothing is charged for bookings.

## Security

Security headers on every page (`next.config.ts`): no framing (`X-Frame-Options: DENY`, `frame-ancestors 'none'`), `nosniff`, strict referrer and permissions policies, HSTS in production. Sessions are HTTP-only cookies set by the API through the same-origin proxy; protected routes are checked in `middleware.ts` and again by the API on every call.

## Deploying (Vercel)

1. Set `BACKEND_URL` to the API origin (build and runtime).
2. The API must list this site's origin in `CORS_ORIGINS` and use it as `BETTER_AUTH_URL`.
3. Allowed image hosts are in `next.config.ts` (`images.remotePatterns`).
