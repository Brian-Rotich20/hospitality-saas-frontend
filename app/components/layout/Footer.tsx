import Link from 'next/link';
import Image from 'next/image';

// Only real destinations. Contact details, social accounts and legal pages are not linked
// until the business provides them (placeholders such as a 0700 000 000 number were removed).

const COLUMNS = [
  { title: 'Customers', links: [{ label: 'Browse listings', href: '/store' }, { label: 'How LinkMart works', href: '/about' }, { label: 'Create an account', href: '/auth/register' }] },
  { title: 'Vendors', links: [{ label: 'List your business', href: '/auth/register-vendor' }, { label: 'Vendor sign in', href: '/auth/login?redirect=%2Fvendor%2Fdashboard' }] },
];

export function Footer() {
  return (
    <footer className="bg-[#030207] text-white/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link href="/store" className="inline-flex items-center gap-2.5 no-underline">
              <Image src="/images/mark.png" alt="" width={40} height={40} className="w-10 h-10 rounded-full" />
              <span className="text-[24px] font-bold tracking-[-0.02em] text-white">Link<span className="text-[#C6F432]">Mart</span></span>
            </Link>
            <p className="mt-4 text-[14px] leading-relaxed">
              Find venues, caterers and event services in Kenya and request to book. Vendors reply within 24 hours,
              and you pay the vendor directly.
            </p>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#C6F432] mb-4">{c.title}</h3>
              <ul className="space-y-3">
                {c.links.map((l) => (
                  <li key={l.href}><Link href={l.href} className="text-[14px] text-white/70 hover:text-white no-underline">{l.label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-12 pt-6 border-t border-white/10 text-[13px] text-white/50">© {new Date().getFullYear()} LinkMart. All rights reserved.</p>
      </div>
    </footer>
  );
}
