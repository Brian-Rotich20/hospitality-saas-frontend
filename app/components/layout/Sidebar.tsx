'use client';

// Role sidebar for the signed-in areas: a floating card with the person (avatar, name, email
// and two live figures), the navigation, and sign out pinned at the bottom.
// Desktop: collapses to an icon rail with the round chevron; the choice is remembered (AppShell).
// Mobile: a bottom dock with the main destinations plus "More", which opens the full card
// as a drawer.

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, Calendar, BarChart3, Users, LogOut, Settings, ShoppingBag, X, Heart,
  MessageSquare, CreditCard, LayoutList, Receipt, Flag, TrendingUp, Tags, UserRound, UserCog,
  ChevronLeft, ChevronRight, Menu,
} from 'lucide-react';
import { useAuth } from '../../lib/auth/auth.context';
import { useProfile } from '../../lib/hooks/useProfile';
import { useUnreadCount } from '../../lib/messaging/unread';
import { adminOperationsService, adminService, bookingsService, customerService, listingsService, subscriptionService } from '../../lib/api/endpoints';
import type { SubscriptionOverview } from '../../lib/types/subscription';
import { subscriptionHeadline } from '../../lib/subscriptions/subscription-ui';

type Role = 'customer' | 'vendor' | 'admin';
interface NavItem { href: string; label: string; Icon: React.ElementType; messages?: boolean; /** Active for every path under this prefix. */ match?: string }

const NAV: Record<Role, { title: string; primary: NavItem[]; general: NavItem[] }> = {
  vendor: {
    title: 'Business',
    primary: [
      { href: '/vendor/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
      { href: '/vendor/listings',  label: 'Listings',  Icon: LayoutList },
      { href: '/vendor/bookings',  label: 'Bookings',  Icon: Calendar },
      { href: '/messages',         label: 'Messages',  Icon: MessageSquare, messages: true },
      { href: '/vendor/analytics', label: 'Analytics', Icon: BarChart3 },
    ],
    general: [
      { href: '/vendor/subscription',     label: 'Subscription', Icon: CreditCard },
      { href: '/vendor/settings/profile', label: 'My Profile', Icon: UserCog, match: '/vendor/settings' },
      { href: '/store',                   label: 'Browse store', Icon: ShoppingBag },
    ],
  },
  admin: {
    title: 'Platform',
    primary: [
      { href: '/admin/dashboard',     label: 'Dashboard',     Icon: LayoutDashboard },
      { href: '/admin/vendors',       label: 'Vendors',       Icon: Users },
      { href: '/admin/customers',     label: 'Customers',     Icon: UserRound },
      { href: '/admin/bookings',      label: 'Bookings',      Icon: Calendar },
      { href: '/admin/subscriptions', label: 'Subscriptions', Icon: CreditCard },
      { href: '/admin/payments',      label: 'Payments',      Icon: Receipt },
      { href: '/admin/revenue',       label: 'Revenue',       Icon: TrendingUp },
      { href: '/admin/messages',      label: 'Message reports', Icon: Flag },
      { href: '/admin/reviews',       label: 'Listing reviews', Icon: Flag },
      { href: '/admin/categories',    label: 'Categories',    Icon: Tags },
    ],
    general: [
      // No "Browse store" for admins: the LinkMart logo in the navbar goes there, and the
      // eleven-item admin menu must fit a laptop screen without scrolling.
      { href: '/admin/settings', label: 'Settings', Icon: Settings },
    ],
  },
  customer: {
    title: 'Menu',
    primary: [
      { href: '/customer/dashboard', label: 'Home',        Icon: LayoutDashboard },
      { href: '/customer/bookings',  label: 'My Bookings', Icon: Calendar },
      { href: '/customer/saved',     label: 'Saved',       Icon: Heart },
      { href: '/messages',           label: 'Messages',    Icon: MessageSquare, messages: true },
    ],
    general: [
      { href: '/customer/account/profile', label: 'My Profile', Icon: UserCog },
      { href: '/store',                    label: 'Browse store', Icon: ShoppingBag },
    ],
  },
};

export const ACCOUNT_HREF: Record<Role, string> = {
  vendor: '/vendor/settings/profile', customer: '/customer/account/profile', admin: '/admin/settings',
};

/** A conversation fills the phone screen with its own composer, so the dock and footer step aside. */
export const isConversation = (pathname: string) => /^\/messages\/[^/]+/.test(pathname);

function useActive() {
  const pathname = usePathname();
  return (item: NavItem) => {
    if (item.match) return pathname.startsWith(item.match);
    return item.href.endsWith('dashboard') ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
  };
}

// ─── Live figures in the profile card ────────────────────────────────────────

interface Figure { label: string; value: string | null; href: string }
const count = (n: number) => (n >= 100 ? '100+' : String(n));
const len = (p: Promise<{ data: unknown }>) => p.then((r) => (Array.isArray(r.data) ? count(r.data.length) : null)).catch(() => null);

function useFigures(role: Role): Figure[] {
  const pathname = usePathname();
  const [values, setValues] = useState<(string | null)[]>([null, null]);
  useEffect(() => {
    let cancelled = false;
    const calls: Promise<string | null>[] =
      role === 'vendor' ? [
        listingsService.getMyListings().then((r) => count((r.data ?? []).filter((l) => l.status === 'active').length)).catch(() => null),
        len(bookingsService.getPending()),
      ]
      : role === 'admin' ? [
        len(adminService.getAllBookings({ status: 'requested', limit: 100 }) as Promise<{ data: unknown }>),
        adminOperationsService.health().then((r) => {
          const p = (r.data as { payments?: { awaitingReview?: number } }).payments;
          return p?.awaitingReview !== undefined ? String(p.awaitingReview) : null;
        }).catch(() => null),
      ]
      : [
        len(bookingsService.getMyBookings({ limit: 100 })),
        len(customerService.getSaved() as Promise<{ data: unknown }>),
      ];
    void Promise.all(calls).then((v) => { if (!cancelled) setValues(v); });
    return () => { cancelled = true; };
  }, [role, pathname]);

  const labels: [Figure, Figure] =
    role === 'vendor' ? [{ label: 'Live listings', value: null, href: '/vendor/listings' }, { label: 'Requests', value: null, href: '/vendor/bookings' }]
    : role === 'admin' ? [{ label: 'Requests', value: null, href: '/admin/bookings' }, { label: 'To review', value: null, href: '/admin/payments' }]
    : [{ label: 'Bookings', value: null, href: '/customer/bookings' }, { label: 'Saved', value: null, href: '/customer/saved' }];
  return labels.map((f, i) => ({ ...f, value: values[i] ?? null }));
}

// ─── Pieces ──────────────────────────────────────────────────────────────────

function Avatar({ size, name, url }: { size: number; name: string; url?: string | null }) {
  return (
    <span className="rounded-full overflow-hidden flex items-center justify-center bg-primary-subtle text-primary shrink-0 ring-2 ring-card shadow-sm" style={{ width: size, height: size }}>
      {url
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={url} alt="" className="w-full h-full object-cover" />
        : <span className="font-bold" style={{ fontSize: size * 0.4 }}>{name.charAt(0).toUpperCase()}</span>}
    </span>
  );
}

function NavLink({ item, active, unread, onClick, rail }: { item: NavItem; active: boolean; unread: number; onClick: () => void; rail: boolean }) {
  const { href, label, Icon } = item;
  return (
    <Link href={href} onClick={onClick} aria-current={active ? 'page' : undefined}
      aria-label={rail ? (unread > 0 ? `${label}, ${unread} unread` : label) : undefined} title={rail ? label : undefined}
      className={`relative flex items-center gap-2.5 rounded-lg text-[13px] no-underline transition-colors
        ${rail ? 'justify-center w-10 h-10 mx-auto' : 'px-3 h-9'}
        ${active
          ? 'bg-primary text-white font-semibold shadow-[0_4px_12px_-4px_rgba(0,131,30,0.45)]'
          : 'text-text-primary font-medium hover:bg-surface-muted'}`}>
      <Icon size={17} className="shrink-0" aria-hidden />
      {!rail && <span className="flex-1 truncate">{label}</span>}
      {unread > 0 && (rail
        ? <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-error ring-2 ring-card" aria-hidden />
        : <span className={`min-w-[20px] h-[20px] px-1.5 rounded-md text-[11px] font-bold flex items-center justify-center tabular-nums ${active ? 'bg-white text-primary' : 'bg-error text-white'}`}>
            <span className="sr-only">, </span>{unread > 9 ? '9+' : unread}<span className="sr-only"> unread</span>
          </span>)}
    </Link>
  );
}

/** Vendors see their real subscription state; it links to billing. */
function VendorSubscriptionNote({ onClick, rail }: { onClick: () => void; rail: boolean }) {
  const [overview, setOverview] = useState<SubscriptionOverview | null>(null);
  const pathname = usePathname();
  useEffect(() => {
    let cancelled = false;
    subscriptionService.overview()
      .then((res) => { if (!cancelled) setOverview(res.data); })
      .catch(() => { /* the billing page reports errors; the note is optional */ });
    return () => { cancelled = true; };
  }, [pathname]);
  if (!overview) return null;
  const h = subscriptionHeadline(overview);
  if (h.tone !== 'bad' && h.tone !== 'warn' && rail) return null;
  const tone = h.tone === 'bad' ? 'border-error-border bg-error-bg' : h.tone === 'warn' ? 'border-warning-border bg-warning-bg' : 'border-border bg-page';
  if (rail) {
    return (
      <Link href="/vendor/subscription" onClick={onClick} aria-label={h.title} title={h.title}
        className={`mx-auto w-10 h-10 rounded-lg border flex items-center justify-center no-underline ${tone}`}>
        <CreditCard size={18} className={h.tone === 'bad' ? 'text-error' : 'text-warning'} aria-hidden />
      </Link>
    );
  }
  return (
    <Link href="/vendor/subscription" onClick={onClick}
      title={h.detail ?? undefined}
      className={`flex items-center gap-2 rounded-lg border px-3 py-2 no-underline transition-colors hover:border-border-strong ${tone}`}>
      <CreditCard size={15} className={`shrink-0 ${h.tone === 'bad' ? 'text-error' : h.tone === 'warn' ? 'text-warning' : 'text-text-secondary'}`} aria-hidden />
      <span className={`text-[12px] font-semibold leading-snug truncate ${h.tone === 'bad' ? 'text-error' : h.tone === 'warn' ? 'text-warning' : 'text-text-primary'}`}>{h.title}</span>
    </Link>
  );
}

function SidebarCard({ role, rail, onNavigate, onClose, onToggle }: {
  role: Role; rail: boolean; onNavigate: () => void; onClose?: () => void; onToggle?: () => void;
}) {
  const { user, logout } = useAuth();
  const profile = useProfile();
  const isActive = useActive();
  const figures = useFigures(role);
  const unread = useUnreadCount(role !== 'admin');
  const { title, primary, general } = NAV[role];
  const name = profile?.fullName || user?.fullName || user?.email?.split('@')[0] || 'Account';

  const section = (label: string, items: NavItem[]) => (
    <div>
      {rail ? <div className="mx-3 my-2 border-t border-border" aria-hidden />
        : <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-text-muted">{label}</p>}
      <div className="space-y-0.5">
        {items.map((item) => (
          <NavLink key={item.href} item={item} active={isActive(item)} rail={rail}
            unread={item.messages ? unread : 0} onClick={onNavigate} />
        ))}
      </div>
    </div>
  );

  return (
    <div className="relative flex flex-col min-h-0 max-h-full bg-card border border-border rounded-xl shadow-[0_8px_24px_-12px_rgba(3,2,7,0.12)]">
      {onToggle && (
        <button type="button" onClick={onToggle} aria-label={rail ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!rail}
          className="absolute -right-3 top-5 z-10 w-6 h-6 rounded-full border border-border bg-card text-text-secondary shadow-sm flex items-center justify-center hover:text-primary hover:border-primary transition-colors">
          {rail ? <ChevronRight size={14} aria-hidden /> : <ChevronLeft size={14} aria-hidden />}
        </button>
      )}

      {/* The person */}
      <div className={`border-b border-border ${rail ? 'px-2 py-4' : 'p-4'}`}>
        {rail ? (
          <Link href={ACCOUNT_HREF[role]} onClick={onNavigate} aria-label={`My profile: ${name}`} title={name} className="flex justify-center no-underline">
            <Avatar size={40} name={name} url={profile?.avatarUrl} />
          </Link>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <Link href={ACCOUNT_HREF[role]} onClick={onNavigate} className="flex items-center gap-3 min-w-0 flex-1 no-underline group">
                <Avatar size={42} name={name} url={profile?.avatarUrl} />
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold text-text-primary truncate group-hover:text-primary">{name}</span>
                  {user?.email && <span className="block text-[12px] text-text-secondary truncate">{user.email}</span>}
                </span>
              </Link>
              {onClose && (
                <button type="button" onClick={onClose} aria-label="Close menu"
                  className="shrink-0 w-8 h-8 rounded-full border border-border flex items-center justify-center text-text-secondary hover:bg-surface-muted">
                  <X size={16} aria-hidden />
                </button>
              )}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {figures.map((f) => (
                <Link key={f.label} href={f.href} onClick={onNavigate}
                  className="rounded-lg bg-page px-2 py-1.5 text-center no-underline hover:bg-primary-subtle transition-colors">
                  <span className="block text-[16px] font-bold leading-tight text-primary tabular-nums">{f.value ?? '–'}</span>
                  <span className="block text-[11px] text-text-secondary truncate">{f.label}</span>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>

      <nav className={`flex-auto min-h-0 overflow-y-auto overflow-x-hidden space-y-3 [scrollbar-width:thin] ${rail ? 'px-2 py-3' : 'px-3 py-3'}`} aria-label="Main">
        {section(title, primary)}
        {section('Account', general)}
      </nav>

      {/* Dock: billing state and sign out stay pinned to the bottom. */}
      <div className={`border-t border-border space-y-1.5 ${rail ? 'px-2 py-2.5' : 'px-3 py-3'}`}>
        {role === 'vendor' && <VendorSubscriptionNote onClick={onNavigate} rail={rail} />}
        <button type="button" onClick={() => { onNavigate(); void logout(); }}
          aria-label={rail ? 'Log out' : undefined} title={rail ? 'Log out' : undefined}
          className={`flex items-center gap-2.5 rounded-lg text-[13px] font-medium text-error hover:bg-error-bg transition-colors
            ${rail ? 'justify-center w-10 h-10 mx-auto' : 'px-3 h-9 w-full'}`}>
          <LogOut size={17} className="shrink-0" aria-hidden />
          {!rail && 'Log out'}
        </button>
      </div>
    </div>
  );
}

/** Mobile bottom dock: up to four main destinations plus "More" for the full menu. */
function MobileDock({ role, onMore, moreOpen }: { role: Role; onMore: () => void; moreOpen: boolean }) {
  const isActive = useActive();
  const unread = useUnreadCount(role !== 'admin');
  const items = NAV[role].primary.slice(0, 4);
  return (
    <nav aria-label="Quick navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t border-border pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(3,2,7,0.06)]">
      <ul className="grid grid-cols-5 h-16 list-none m-0 p-0">
        {items.map((item) => {
          const active = isActive(item);
          const n = item.messages ? unread : 0;
          return (
            <li key={item.href}>
              <Link href={item.href} aria-current={active ? 'page' : undefined}
                aria-label={n > 0 ? `${item.label}, ${n} unread` : undefined}
                className={`h-full flex flex-col items-center justify-center gap-1 text-[11px] no-underline ${active ? 'text-primary font-semibold' : 'text-text-secondary font-medium'}`}>
                <span className={`relative w-12 h-7 rounded-full flex items-center justify-center transition-colors ${active ? 'bg-primary text-white' : ''}`}>
                  <item.Icon size={18} aria-hidden />
                  {n > 0 && <span className="absolute top-0 right-2 w-2.5 h-2.5 rounded-full bg-error ring-2 ring-card" aria-hidden />}
                </span>
                <span className="truncate max-w-full px-1">{item.label}</span>
              </Link>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={onMore} aria-expanded={moreOpen} aria-haspopup="dialog"
            className="w-full h-full flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-text-secondary">
            <span className="w-12 h-7 rounded-full flex items-center justify-center"><Menu size={18} aria-hidden /></span>
            More
          </button>
        </li>
      </ul>
    </nav>
  );
}

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
  onMobileOpen: () => void;
  /** Desktop only: icon rail instead of the full card. */
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

/** Desktop card (sticky, placed by AppShell in its grid). */
export function Sidebar({ collapsed, onToggleCollapsed }: Pick<SidebarProps, 'collapsed' | 'onToggleCollapsed'>) {
  const role = useRole();
  return (
    <aside aria-label="Sidebar"
      className={`hidden lg:flex flex-col shrink-0 sticky self-start top-[calc(var(--header-h,72px)+20px)] max-h-[calc(100vh-var(--header-h,72px)-40px)] transition-[width] duration-200 ${collapsed ? 'w-[68px]' : 'w-[236px]'}`}>
      <SidebarCard role={role} rail={collapsed} onNavigate={() => undefined} onToggle={onToggleCollapsed} />
    </aside>
  );
}

/** Phone and tablet: the drawer (opened from the navbar menu button or the dock) and the dock. */
export function MobileNav({ mobileOpen, onMobileClose, onMobileOpen }: Pick<SidebarProps, 'mobileOpen' | 'onMobileClose' | 'onMobileOpen'>) {
  const role = useRole();
  const pathname = usePathname();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onMobileClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onMobileClose]);

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 bg-black/40 z-[60] lg:hidden" onClick={onMobileClose} aria-hidden />}
      <div aria-hidden={!mobileOpen} role="dialog" aria-label="Menu"
        className={`fixed left-0 top-0 h-[100dvh] w-[300px] max-w-[88vw] z-[70] lg:hidden p-3
          transform transition-transform duration-200 ease-out ${mobileOpen ? 'translate-x-0' : '-translate-x-full invisible'}`}>
        <SidebarCard role={role} rail={false} onNavigate={onMobileClose} onClose={onMobileClose} />
      </div>
      {!isConversation(pathname) && <MobileDock role={role} onMore={onMobileOpen} moreOpen={mobileOpen} />}
    </>
  );
}

function useRole(): Role {
  const { user } = useAuth();
  return user?.role === 'vendor' || user?.role === 'admin' ? user.role : 'customer';
}
