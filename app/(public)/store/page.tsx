// app/(public)/store/page.tsx
// ✅ Server Component — fetches categories + listings server-side, before
// any HTML is sent. Category/search filtering is driven entirely by the URL
// (?category=&search=), so every filtered view is a real, crawlable,
// server-rendered page — not a client-side fetch that happens after
// hydration and JS execution.

import { publicCatalogueFetch, serverFetch } from '../../lib/api/server';
import type { Listing, Category } from '../../lib/types/listing';
import { StoreLayout } from '../../components/listings/StoreContent';
import { MAX_OFFSET, readPage } from '../../lib/pagination';

interface Props {
  searchParams: Promise<{ category?: string; search?: string; page?: string | string[] }>;
}

const PAGE_SIZE = 20;

function asArray<T>(value: T[] | { data?: T[] } | null): T[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
}

export default async function StorePage({ searchParams }: Props) {
  const { category: categorySlug, search: searchQuery, page: rawPage } = await searchParams;
  const page = readPage(rawPage, PAGE_SIZE);
  const offset = (page - 1) * PAGE_SIZE;

  const listingsQuery = new URLSearchParams();
  if (categorySlug) listingsQuery.set('categorySlug', categorySlug);
  if (searchQuery)  listingsQuery.set('search', searchQuery);
  listingsQuery.set('limit', String(PAGE_SIZE));
  listingsQuery.set('offset', String(offset));
  const listingsPath = `/listings${listingsQuery.toString() ? `?${listingsQuery}` : ''}`;

  const firstPage = !categorySlug && !searchQuery && page === 1;
  const [categoriesRes, listingsRes] = await Promise.all([
    publicCatalogueFetch<Category[] | { data: Category[] }>('/categories', 60),
    firstPage
      ? publicCatalogueFetch<Listing[] | { data: Listing[] }>(listingsPath, 30)
      : serverFetch<Listing[] | { data: Listing[] }>(listingsPath, { signal: AbortSignal.timeout(8_000) }),
  ]);

  if (categoriesRes.error) console.error('[StorePage] /categories failed:', categoriesRes.error);
  if (listingsRes.error) throw new Error('Could not load listings');

  const categories: Category[] = asArray(categoriesRes.data);
  const listings:   Listing[]  = asArray(listingsRes.data);
  const total = listingsRes.total ?? listings.length;
  function pageHref(target: number) {
    const query = new URLSearchParams();
    if (categorySlug) query.set('category', categorySlug);
    if (searchQuery) query.set('search', searchQuery);
    if (target > 1) query.set('page', String(target));
    return query.size ? `/store?${query}` : '/store';
  }

  return (
    <StoreLayout
      categories={categories}
      listings={listings}
      activeSlug={categorySlug}
      searchQuery={searchQuery}
      pagination={{
        page, total,
        previous: page > 1 ? pageHref(page - 1) : undefined,
        next: offset + PAGE_SIZE < total && offset + PAGE_SIZE <= MAX_OFFSET ? pageHref(page + 1) : undefined,
      }}
    />
  );
}

export async function generateMetadata({ searchParams }: Props) {
  const { category } = await searchParams;
  return {
    title: category
      ? `${category.replace(/-/g, ' ')} | LinkMart`
      : 'Browse Venues & Services | LinkMart',
    description: 'Find verified vendors for venues, catering, photography, transport and more across Kenya.',
  };
}
