// Pure helpers (no 'use client', no React) so middleware and client code share one rule set.

/** Same-origin paths only. Rejects //host, backslashes and control characters (browsers
 *  strip tabs/newlines, so "/\t/evil.com" would otherwise become "//evil.com"). */
export function getSafeRedirect(redirectTo: string | null | undefined): string | null {
  if (!redirectTo) return null;
  if (!redirectTo.startsWith('/') || redirectTo.startsWith('//')) return null;
  if (redirectTo.includes('\\')) return null;
  if (/[\u0000-\u001F\u007F]/.test(redirectTo)) return null;
  return redirectTo;
}

/** The post-auth destination: `redirect`, with `callbackURL` accepted as an alias. */
export function readRedirect(redirect: string | null | undefined, callbackURL?: string | null): string | null {
  return getSafeRedirect(redirect) ?? getSafeRedirect(callbackURL);
}

/** Same, for a server page's `searchParams` object. */
export function redirectFromRecord(sp: Record<string, string | string[] | undefined>): string | null {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return readRedirect(first(sp.redirect), first(sp.callbackURL));
}

/** Link to an auth page that keeps the destination and the vendor intent. */
export function authHref(path: string, ctx: { redirect?: string | null; intent?: 'vendor' | null } = {}): string {
  const q = new URLSearchParams();
  const safe = getSafeRedirect(ctx.redirect);
  if (safe) q.set('redirect', safe);
  if (ctx.intent === 'vendor') q.set('intent', 'vendor');
  const s = q.toString();
  return s ? `${path}?${s}` : path;
}