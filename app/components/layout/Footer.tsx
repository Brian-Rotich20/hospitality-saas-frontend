import Link from 'next/link';
import Image from 'next/image';

const COLUMNS = [
  {
    title: 'Customers',
    links: [
      { label: 'Browse listings', href: '/store' },
      { label: 'How LinkMart works', href: '/about' },
      { label: 'Create an account', href: '/auth/register' },
    ],
  },
  {
    title: 'Vendors',
    links: [
      { label: 'List your business', href: '/auth/register-vendor' },
      { label: 'Vendor sign in', href: '/auth/login?redirect=%2Fvendor%2Fdashboard' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-primary text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 py-8 sm:gap-x-8 md:grid-cols-[2fr_1fr_1fr] md:py-12">
          <div>
            <Link
              href="/store"
              aria-label="LinkMart home"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg no-underline focus-visible:outline-white!"
            >
              <Image src="/images/mark.png" alt="" width={36} height={36} className="size-9 rounded-full" />
              <span className="text-[22px] font-bold tracking-[-0.02em]">LinkMart</span>
            </Link>
            <p className="mt-2 max-w-sm text-sm leading-relaxed">
              Find venues, caterers and event services in Kenya and request to book. Vendors reply within 24 hours,
              and you pay the vendor directly.
            </p>
          </div>
          {COLUMNS.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="mb-1 text-[15px] font-semibold">{title}</h2>
              <ul>
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex min-h-11 items-center rounded-md text-sm no-underline underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-white!"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="border-t border-white/25 py-5 text-[13px]">
          © {new Date().getFullYear()} LinkMart. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
