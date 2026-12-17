// components/store/StoreLayout.tsx
// ✅ Server Component — sidebar, category grid, and listing grid are all
// pure Links; nothing here actually needs client JS. Each ListingCard is
// individually wrapped in CardBoundary so one bad listing can't crash the
// whole page.

import Link from 'next/link';
import Image from 'next/image';
import {
  Package, ChevronRight,
  Building2, Utensils, Camera, Music, Flower2,
  Bus, MoreHorizontal, BookOpen, Sparkles, LayoutGrid,
} from 'lucide-react';
import type { Listing, Category } from '../../lib/types/listing';
import { ListingCard } from '../listings/ListingCard';
import { CardBoundary } from './CardBoundary';
import { PageLinks } from '../ui/PageLinks';

const ICON_MAP: Record<string, React.ElementType> = {
  LayoutGrid, Building2, Utensils, Camera, Music,
  Flower2, Bus, MoreHorizontal, BookOpen, Sparkles,
  venues: Building2, catering: Utensils, photography: Camera,
  music: Music, decor: Flower2, transport: Bus,
  entertainment: MoreHorizontal, education: BookOpen,
};

function DesktopSidebar({ categories, activeSlug }: { categories: Category[]; activeSlug?: string }) {
  const total = categories.reduce((n, c) => n + (c.listingCount ?? 0), 0);
  const counted = categories.some((c) => typeof c.listingCount === 'number');
  const allItem: Category = { id: 'all', name: 'All Categories', slug: 'all', icon: 'LayoutGrid', ...(counted ? { listingCount: total } : {}) };
  const items = [allItem, ...categories];

  return (
    <nav className="py-2">
      {items.map(({ id, name, slug, icon, imageUrl, listingCount }) => {
        const Icon   = (icon && ICON_MAP[icon]) ? ICON_MAP[icon] : (ICON_MAP[slug] ?? Sparkles);
        const href   = slug === 'all' ? '/store' : `/store?category=${slug}`;
        const active = slug === 'all' ? !activeSlug : activeSlug === slug;

        return (
          <Link key={id} href={href} className={`sidebar-item${active ? ' active' : ''}`}>
            <div className="sidebar-icon">
              {imageUrl ? (
                <Image src={imageUrl} alt={name} width={40} height={40} className="w-full h-full object-cover" />
              ) : (
                <Icon size={17} className={active ? 'text-white' : 'text-text-muted'} strokeWidth={active ? 2.2 : 1.7} />
              )}
            </div>
            <span className={`flex-1 text-xs font-semibold leading-tight min-w-0 ${active ? 'text-primary' : 'text-text-secondary'}`}>
              {name}
            </span>
            {typeof listingCount === 'number' ? (
              <span className={`shrink-0 min-w-[24px] h-5 px-1.5 rounded-full text-[11px] font-semibold flex items-center justify-center tabular-nums
                ${active ? 'bg-primary text-white' : 'bg-surface-muted text-text-secondary'}`}
                aria-label={`${listingCount} listing${listingCount === 1 ? '' : 's'}`}>
                {listingCount}
              </span>
            ) : (
              <ChevronRight size={13} className={active ? 'text-primary shrink-0' : 'text-text-muted shrink-0'} />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileCategoryGrid({ categories }: { categories: Category[] }) {
  if (!categories.length) return null;

  return (
    <section className="px-3 pt-3 pb-2">
      <h2 className="section-label mb-2">Categories</h2>
      <div className="grid grid-cols-4 gap-2">
        {categories.map(({ id, name, slug, icon, imageUrl, listingCount }) => {
          const Icon = (icon && ICON_MAP[icon]) ? ICON_MAP[icon] : (ICON_MAP[slug] ?? Sparkles);
          return (
            <Link key={id} href={`/store?category=${slug}`} className="flex flex-col items-center gap-1 no-underline group">
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-surface-muted flex items-center
                justify-center border border-border group-hover:border-brand/20
                group-active:scale-95 transition-all duration-150 mx-auto">
                {imageUrl ? (
                  <Image src={imageUrl} alt={name} width={56} height={56}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <Icon size={20} strokeWidth={1.5} className="text-text-muted group-hover:text-brand-text transition-colors" />
                )}
              </div>
              <span className="text-[10px] font-semibold text-center leading-tight line-clamp-2 w-full
                text-text-secondary group-hover:text-brand-text transition-colors">
                {name}
              </span>
              {typeof listingCount === 'number' && (
                <span className="text-[10px] text-text-muted tabular-nums -mt-0.5">
                  {listingCount} listing{listingCount === 1 ? '' : 's'}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function StoreLayout({
  categories, listings, activeSlug, searchQuery, pagination,
}: {
  categories: Category[];
  listings: Listing[];
  activeSlug?: string;
  searchQuery?: string;
  pagination: { page: number; total: number; previous?: string; next?: string };
}) {
  const showMobileGrid = !activeSlug && !searchQuery;
  const headerH = 'var(--header-h, 116px)';
  const isEmpty = listings.length === 0;
  const categoryName = activeSlug ? (categories.find((c) => c.slug === activeSlug)?.name ?? activeSlug.replace(/-/g, ' ')) : null;
  const heading = searchQuery
    ? `Results for “${searchQuery}”${categoryName ? ` in ${categoryName}` : ''}`
    : categoryName ?? 'Venues and event services';

  return (
    <div className="min-h-screen bg-page">
      <div className="flex max-w-screen-xl mx-auto">

        <aside className="hidden lg:block w-56 xl:w-64 shrink-0 scrollbar-none z-20
          bg-card border-r border-border sticky overflow-y-auto self-start"
          style={{ top: headerH, height: `calc(100vh - ${headerH})` }}>
          <DesktopSidebar categories={categories} activeSlug={activeSlug} />
        </aside>

        <main className="flex-1 min-w-0">

          {/* Mobile category grid */}
          <div className="lg:hidden">
            {showMobileGrid && <MobileCategoryGrid categories={categories} />}
          </div>

          {/* Page heading: says what is being shown, with a way back to everything. */}
          <div className="px-4 lg:px-6 pt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-[22px] leading-tight font-bold tracking-[-0.01em] text-text-primary capitalize-first">
              {heading}
            </h1>
            {(activeSlug || searchQuery) && (
              <span className="text-[13px] text-text-secondary tabular-nums" role="status">
                {pagination.total} listing{pagination.total === 1 ? '' : 's'}
              </span>
            )}
            {(activeSlug || searchQuery) && (
              <Link href="/store" className="text-[13px] font-semibold text-text-secondary hover:text-text-primary underline underline-offset-2">
                Show everything
              </Link>
            )}
          </div>

          {/* Listings */}
          <div className="px-4 lg:px-6 py-4">
            {showMobileGrid && listings.length > 0 && (
              <h2 className="section-label mb-3 lg:hidden">All Services</h2>
            )}

            {isEmpty ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="empty-icon-wrap mb-3">
                  <Package size={24} className="text-border" />
                </div>
                <p className="text-sm font-bold mb-1 text-text-secondary">{pagination.page > 1 ? 'No services on this page' : 'No services found'}</p>
                <p className="text-xs mb-4 text-text-muted">
                  {searchQuery ? 'Try fewer or different words, or a place name such as Karen.' : activeSlug ? 'Try a different category' : 'No services available yet'}
                </p>
                {(activeSlug || searchQuery) && (
                  <Link href="/store" className="btn btn-primary btn-sm no-underline">Clear Filters</Link>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                  {listings.map((l, index) => (
                    <CardBoundary key={l.id}>
                      <ListingCard listing={l} priority={index === 0} />
                    </CardBoundary>
                  ))}
                </div>
              </>
            )}
            <PageLinks label="Listing pages" {...pagination} />
          </div>
        </main>
      </div>
    </div>
  );
}
