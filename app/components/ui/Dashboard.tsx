// Dashboard building blocks shared by the customer, vendor and admin areas: the green hero
// banner (title, actions or a search field), stat cards with a round icon, section cards with
// a "View all" button, pill tabs with counts and list rows with a thumbnail.
// Colours are LinkMart's own: green #00831E, orange #E08D35, ink #030207.

import Link from 'next/link';
import { Search } from 'lucide-react';

export function HeroBanner({ title, subtitle, children, aside }: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Buttons or a HeroSearch, shown under the text. */
  children?: React.ReactNode;
  /** Optional content on the right (e.g. a figure). */
  aside?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-[linear-gradient(115deg,#006A18_0%,#00831E_45%,#14A23A_100%)] text-white px-6 py-7 sm:px-8 sm:py-8 shadow-[0_12px_32px_-12px_rgba(0,106,24,0.55)]">
      {/* Decorative arcs: pure ornament, hidden from assistive tech. */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 800 220">
        <path d="M520 0 C 600 80, 700 120, 800 110 L 800 0 Z" fill="rgba(255,255,255,0.08)" />
        <path d="M430 220 C 520 120, 640 70, 800 60 L 800 220 Z" fill="rgba(255,255,255,0.07)" />
        <circle cx="760" cy="200" r="90" fill="rgba(198,244,50,0.10)" />
      </svg>
      <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-[24px] sm:text-[28px] font-bold leading-tight tracking-[-0.015em] text-white text-balance">{title}</h1>
          {subtitle && <p className="mt-1.5 text-[14px] sm:text-[15px] leading-relaxed text-white/85 max-w-[60ch]">{subtitle}</p>}
          {children && <div className="mt-5 flex flex-wrap items-center gap-2.5">{children}</div>}
        </div>
        {aside && <div className="relative shrink-0">{aside}</div>}
      </div>
    </section>
  );
}

const HERO_BTN = 'inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl text-[14px] font-semibold no-underline transition-colors whitespace-nowrap';

/** Buttons that read on the green banner: solid white, orange, or outlined white. */
export function HeroLink({ href, children, tone = 'white' }: { href: string; children: React.ReactNode; tone?: 'white' | 'brand' | 'outline' }) {
  const cls = tone === 'brand' ? 'bg-brand text-on-brand hover:bg-brand-hover'
    : tone === 'outline' ? 'border border-white/50 text-white hover:bg-white/10'
    : 'bg-white text-primary hover:bg-primary-subtle';
  return <Link href={href} className={`${HERO_BTN} ${cls}`}>{children}</Link>;
}

export function HeroSearch({ value, onChange, placeholder, label }: {
  value: string; onChange: (v: string) => void; placeholder: string; label: string;
}) {
  return (
    <div className="relative w-full max-w-[640px]">
      <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/85 pointer-events-none" aria-hidden />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={label}
        className="w-full h-12 rounded-xl bg-white/15 border border-white/30 pl-11 pr-4 text-[15px] text-white placeholder:text-white/80 outline-none focus:bg-white/25 focus:border-white/60 transition-colors" />
    </div>
  );
}

type StatTone = 'green' | 'orange' | 'ink' | 'red';
const STAT_TONE: Record<StatTone, { value: string; icon: string }> = {
  green:  { value: 'text-primary',      icon: 'bg-primary text-white' },
  orange: { value: 'text-brand-text',   icon: 'bg-brand text-on-brand' },
  ink:    { value: 'text-text-primary', icon: 'bg-[#030207] text-white' },
  red:    { value: 'text-error',        icon: 'bg-error text-white' },
};

export function StatCard({ label, value, icon, tone = 'green', href, hint }: {
  label: string;
  value: React.ReactNode;
  icon: React.ReactNode;
  tone?: StatTone;
  href?: string;
  hint?: React.ReactNode;
}) {
  const t = STAT_TONE[tone];
  const body = (
    <>
      <div className="min-w-0">
        <p className="text-[13px] text-text-secondary">{label}</p>
        <p className={`mt-1 text-[26px] leading-none font-bold tabular-nums ${t.value}`}>{value}</p>
        {hint && <p className="mt-2 text-[12px] text-text-muted">{hint}</p>}
      </div>
      <span className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${t.icon}`} aria-hidden>{icon}</span>
    </>
  );
  const cls = 'flex items-center justify-between gap-3 bg-card border border-border rounded-2xl px-5 py-5 shadow-[0_1px_3px_rgba(3,2,7,0.04)]';
  return href
    ? <Link href={href} className={`${cls} no-underline transition-shadow hover:shadow-md`}>{body}</Link>
    : <div className={cls}>{body}</div>;
}

export function StatGrid({ children, cols = 3 }: { children: React.ReactNode; cols?: 2 | 3 | 4 }) {
  const c = cols === 4 ? 'sm:grid-cols-2 xl:grid-cols-4' : cols === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3';
  return <div className={`grid grid-cols-1 gap-4 ${c}`}>{children}</div>;
}

/** White section with a title and an optional "View all" link on the right. */
export function SectionCard({ title, description, viewAll, action, children, flush }: {
  title: React.ReactNode;
  description?: React.ReactNode;
  viewAll?: { href: string; label?: string };
  action?: React.ReactNode;
  children: React.ReactNode;
  /** No inner padding below the header (for edge-to-edge lists). */
  flush?: boolean;
}) {
  return (
    <section className="bg-card border border-border rounded-2xl shadow-[0_1px_3px_rgba(3,2,7,0.04)]">
      <header className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 sm:pt-6">
        <div className="min-w-0">
          <h2 className="text-[18px] font-semibold text-text-primary">{title}</h2>
          {description && <p className="mt-0.5 text-[13px] text-text-secondary">{description}</p>}
        </div>
        {action}
        {viewAll && (
          <Link href={viewAll.href} className="shrink-0 h-9 px-4 rounded-lg border border-border-strong text-[13px] font-semibold text-text-primary no-underline flex items-center hover:bg-surface-muted transition-colors">
            {viewAll.label ?? 'View all'}
          </Link>
        )}
      </header>
      <div className={flush ? 'pt-4 pb-2' : 'px-5 sm:px-6 pt-4 pb-5 sm:pb-6'}>{children}</div>
    </section>
  );
}

export interface PillTab<K extends string> { key: K; label: string; count?: number }

export function PillTabs<K extends string>({ tabs, value, onChange, label }: {
  tabs: PillTab<K>[]; value: K; onChange: (k: K) => void; label: string;
}) {
  return (
    <div className="border-b border-border pb-3">
      <div role="tablist" aria-label={label} className="flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1">
        {tabs.map((t) => {
          const active = t.key === value;
          return (
            <button key={t.key} type="button" role="tab" aria-selected={active} onClick={() => onChange(t.key)}
              className={`shrink-0 h-10 px-4 rounded-xl flex items-center gap-2 text-[14px] font-semibold transition-colors
                ${active ? 'bg-primary text-white shadow-[0_4px_12px_rgba(0,131,30,0.25)]' : 'text-text-secondary hover:bg-card hover:text-text-primary'}`}>
              {t.label}
              {t.count !== undefined && (
                <span className={`min-w-[22px] h-[22px] px-1.5 rounded-full text-[12px] font-semibold flex items-center justify-center tabular-nums
                  ${active ? 'bg-white text-primary' : 'bg-card border border-border text-text-secondary'}`}>{t.count}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Square thumbnail used in list rows and cards. */
export function Thumb({ src, size = 56, fallback }: { src?: string | null; size?: number; fallback?: React.ReactNode }) {
  return (
    <span className="shrink-0 rounded-xl bg-surface-muted overflow-hidden flex items-center justify-center text-text-muted" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt="" className="w-full h-full object-cover" /> : fallback}
    </span>
  );
}

/** Bordered row inside a SectionCard: thumbnail, text, and something on the right. */
export function ItemRow({ href, thumb, title, subtitle, meta, right }: {
  href: string;
  thumb?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  meta?: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <Link href={href} className="flex items-start sm:items-center gap-3 sm:gap-4 rounded-xl border border-border bg-card p-3 sm:px-4 sm:py-3.5 no-underline transition-colors hover:bg-page hover:border-border-strong">
      {thumb}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-text-primary truncate">{title}</span>
        {subtitle && <span className="block mt-0.5 text-[13px] text-primary truncate">{subtitle}</span>}
        {meta && <span className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-text-secondary">{meta}</span>}
        {/* On phones the status sits under the text so the row keeps its width. */}
        {right && <span className="sm:hidden mt-2 flex flex-wrap gap-2">{right}</span>}
      </span>
      {right && <span className="hidden sm:flex shrink-0 flex-col items-end gap-2">{right}</span>}
    </Link>
  );
}

/** Icon + text pair for row metadata. */
export function Meta({ icon, children, tone }: { icon: React.ReactNode; children: React.ReactNode; tone?: 'warning' | 'error' }) {
  const c = tone === 'warning' ? 'text-warning font-semibold' : tone === 'error' ? 'text-error font-semibold' : '';
  return <span className={`inline-flex items-center gap-1.5 tabular-nums ${c}`}><span className={tone ? "" : "text-primary"} aria-hidden>{icon}</span>{children}</span>;
}

/** Tabs that are separate pages (links), styled like PillTabs. */
export function LinkTabs({ tabs, active, label }: { tabs: { href: string; label: string; key: string }[]; active: string; label: string }) {
  return (
    <nav aria-label={label} className="border-b border-border pb-3">
      <div className="flex gap-2 overflow-x-auto scrollbar-hide">
        {tabs.map((t) => {
          const on = t.key === active;
          return (
            <Link key={t.key} href={t.href} aria-current={on ? 'page' : undefined}
              className={`shrink-0 h-10 px-4 rounded-xl flex items-center text-[14px] font-semibold no-underline transition-colors
                ${on ? 'bg-primary text-white shadow-[0_4px_12px_rgba(0,131,30,0.25)]' : 'text-text-secondary hover:bg-card hover:text-text-primary'}`}>
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
