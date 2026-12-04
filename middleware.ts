// middleware.ts  (Next.js root — same level as app/)
import { NextRequest, NextResponse } from 'next/server';
import { backendOrigin, clientIpFrom } from './app/lib/api/backend';
import { readRedirect } from './app/lib/auth/redirect';



type UserRole = 'customer' | 'vendor' | 'admin';

interface SessionUser { role?: UserRole; emailVerified?: boolean; vendorOnboarded?: boolean; }

interface SessionResponse { user?: SessionUser; }

const AUTH_ORIGIN = backendOrigin(process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');
const AUTH_ENTRY = ['/auth/login', '/auth/register', '/auth/register-vendor'];

const DASHBOARD_BY_ROLE: Record<UserRole, string> = {
  admin: '/admin/dashboard',
  vendor: '/vendor/dashboard',
  customer: '/store',
};


async function getSession(request: NextRequest): Promise<SessionUser | null> {
  const cookie = request.headers.get('cookie');
  if (!cookie) return null;
  try {
    const clientIp = clientIpFrom((name) => request.headers.get(name));
    const response = await fetch(AUTH_ORIGIN + '/api/auth/get-session', {
      headers: { cookie, ...(clientIp ? { 'x-forwarded-for': clientIp } : {}) }, cache: 'no-store',
    });
    if (!response.ok) return null;
    return ((await response.json()) as SessionResponse | null)?.user ?? null;
  } catch {
    return null;
  }
}

/** Where a signed-in user on an auth page should go: the requested page, never another auth screen. */
function afterSignInTarget(request: NextRequest): string | null {
  const p = request.nextUrl.searchParams;
  const target = readRedirect(p.get('redirect'), p.get('callbackURL'));
  if (!target) return null;
  return AUTH_ENTRY.includes(target.split(/[?#]/)[0] ?? '') ? null : target;
}

function redirectToLogin(request: NextRequest) {
  const url = new URL('/auth/login', request.url);
  url.searchParams.set('redirect', request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(url);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const user = await getSession(request);
  const role = user?.role;
  const isVerified = user?.emailVerified === true;

  // ── 1. /admin/* ────────────────────────────────────────────────────────────
  if (pathname.startsWith('/admin')) {
    if (!user) return redirectToLogin(request);    
    if (role !== 'admin') return NextResponse.redirect(new URL(DASHBOARD_BY_ROLE[role ?? 'customer'], request.url));
    return NextResponse.next();
  }

  // ── 2. /vendor/* ───────────────────────────────────────────────────────────
  if (pathname.startsWith('/vendor')) {
    if (!user) return redirectToLogin(request);
    return NextResponse.next();
  }
  // ── 3. /customer/* ─────────────────────────────────────────────────────────
  if (pathname.startsWith('/customer')) {
    if (!user) return redirectToLogin(request);
    if (role !== 'customer') return NextResponse.redirect(new URL(DASHBOARD_BY_ROLE[role ?? 'customer'], request.url));
    return NextResponse.next();
  }

  // ── 4. /messages/* (customers and vendors; admins read from moderation) ────
  if (pathname === '/messages' || pathname.startsWith('/messages/')) {
    if (!user) return redirectToLogin(request);
    return NextResponse.next();
  }

  // ── 5. Auth pages — length if already logged in + verified ──────────
  if (
    pathname === '/auth/login' ||
    pathname === '/auth/register' ||
    pathname === '/auth/register-vendor'
  ) {
    if (user && isVerified) {
    const target = afterSignInTarget(request);
    return NextResponse.redirect(new URL(target ?? DASHBOARD_BY_ROLE[role ?? 'customer'], request.url));
  }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/vendor/:path*',
    '/customer/:path*',
    '/auth/login',
    '/auth/register',
    '/auth/register-vendor',
    '/auth/verify-email',
    '/vendor/verify-email',
    '/messages',
    '/messages/:path*',
  ],
};
