# LinkMart Web — Architecture

How the web app is put together, for developers working on it. Business rules live in the API; this app presents them and never invents its own (no booking prices, fees or payment states).

## Request flow

```
Browser ──/api/*──▶ Next.js rewrite ──▶ LinkMart API (BACKEND_URL)
   │                                        ▲
   └── pages: server components fetch ──────┘  (serverFetch in app/lib/api/server.ts)
```

- **Same-origin proxy.** `next.config.ts` rewrites `/api/:path*` to `${BACKEND_URL}/api/:path*`. Session cookies are issued for the web origin, so they are first-party and HTTP-only.
- **Client calls** go through `app/lib/api/client.ts` (Axios, `withCredentials`). Errors become `ApiError { message, code, status, details }`; screens branch on `code`. 5xx and network errors get generic wording, never internals. Every endpoint is wrapped in `app/lib/api/endpoints.ts`.
- **Server calls** (`serverFetch`) render the public catalogue on the server for speed and SEO: `/store` fetches categories (revalidated every 60 s, they carry listing counts) and listings (never cached) in parallel.

## Authentication and access

- `app/lib/auth/auth.context.tsx` holds the session (Better Auth client): `user`, `role`, `isLoading`.
- `middleware.ts` redirects signed-out visitors from `/customer`, `/vendor`, `/admin` and `/messages` to `/auth/login?redirect=…`, and keeps admins-only areas for admins. Each role's layout re-checks on the client. The API checks again on every call; the UI is never the security boundary.
- A 401 on a protected page sends the user to sign in and back.

## Layouts

| Area | Layout |
|---|---|
| Public (`(public)`) | `Header` (green NavBar with search) + page + `Footer` |
| Auth (`/auth/*`) | `AuthShell`: green brand panel (desktop) + white form card on the page colour |
| Signed in (`(customer)`, `(vendor)`, `(admin)`, `(account)`) | `AppShell`: NavBar, sidebar card, content column, footer, phone dock |

`AppShell` (`components/layout/AppShell.tsx`) and `Sidebar.tsx`:

- **Sidebar card** — avatar, name, email, two live figures per role, labelled navigation, solid green active item, subscription note (vendors) and log out. It fits a 1366×768 screen without scrolling; on desktop it collapses to a 68 px icon rail (remembered in `localStorage`, safely wrapped).
- **Phones** — a bottom dock with four main destinations and "More", which opens the same card as a drawer. The dock and footer step aside inside a conversation so the message box has the screen.
- Vendors also see `VendorStatusBanner` (subscription state) above every page.

## UI building blocks

| File | Pieces |
|---|---|
| `components/ui/Button.tsx` | `Button`, `ButtonLink`, `buttonClass` (primary, brand, secondary, ghost, danger) |
| `components/ui/Surface.tsx` | `PageHeader`, `Card`, `Notice`, `Badge`, `EmptyState`, `Skeleton`, `DescriptionList`, `Table` |
| `components/ui/Dashboard.tsx` | `HeroBanner`, `HeroLink`, `HeroSearch`, `StatCard`, `StatGrid`, `SectionCard`, `PillTabs`, `LinkTabs`, `ItemRow`, `Thumb`, `Meta` |
| `components/ui/Dialog.tsx` | `ConfirmDialog` (focus moves in, Escape closes, focus returns) |

Design tokens (colours, radii, shadows) are CSS variables in `app/globals.css` under Tailwind's `@theme`: green `#00831E`, orange `#E08D35`, page `#EBF2F7`, ink `#030207`; status colours for success, warning, error and info.

## Data patterns

- `useLoad(fn, deps)` (`lib/hooks/useLoad.ts`) — uniform `data / error / loading / reload`; stale responses are ignored.
- `useProfile()` (`lib/hooks/useProfile.ts`) — one shared store for the signed-in person's name and photo. `setProfileImage(url)` and `refreshProfile()` update every avatar at once after an upload. For vendors the photo is the business logo (the API keeps them identical).
- `useUnreadCount` / `useConversations` (`lib/messaging/unread.ts`) — polling-based unread counts for the nav badges.
- Bookings helpers (`lib/bookings/booking-ui.ts`) — status labels and colours, Nairobi calendar dates, deadline text.

## Key flows

- **Search** (`NavBar` → `SearchForm`): always navigates to `/store?search=…`, keeping `?category=` when you are inside one. The API matches each word against title, description, place, category and business name; the page shows "Results for … in …" and a count.
- **Request to book** (`/store/[id]/book`): date-range calendar with unavailable days from the API, guests and notes; the API enforces overlaps and the 24-hour vendor deadline.
- **Vendor onboarding** (`/vendor/onboarding`): business details → logo (optional; becomes the profile photo) → ready (trial dates).
- **Uploads** (`lib/uploads/prepare-image.ts`): images over 4.5 MB are resized in the browser (max 2560 px, WebP or JPEG); `toUploadError` turns API codes into clear messages.
- **Listing contact** (`components/listings/detail/ContactPanel.tsx`): WhatsApp, call and email buttons from the vendor's business profile.

## Security in the browser

- Headers on every route (`next.config.ts`): `X-Frame-Options: DENY`, CSP `frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`, `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, HSTS in production.
- No tokens in `localStorage`; only UI preferences (sidebar collapsed) are stored there.
- User content is rendered as text by React; image URLs from the API are HTTPS only.

## Testing

Browser regression suites (Playwright against a local API with fresh PostgreSQL and Redis) cover booking, messaging, availability, subscriptions, admin, vendor contact, uploads and the dashboard. Run `npm run type-check`, `npm run lint` and `npm run build` before merging.
