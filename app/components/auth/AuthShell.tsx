import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Check } from 'lucide-react';

// Split sign-in / sign-up screen in LinkMart's colours: a green brand panel on the left
// (desktop only) and the form in a white card on the page colour (#EBF2F7). Forms inside use
// the .auth-light rules in globals.css for readable sizes and LinkMart colours.

const POINTS = [
  'Venues, caterers and event services across Kenya',
  'Vendors reply to every request within 24 hours',
  'Free to request: you pay the vendor directly',
];

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-light min-h-[100dvh] bg-page grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden lg:flex flex-col justify-center overflow-hidden px-12 xl:px-16 text-white bg-[linear-gradient(140deg,#006A18_0%,#00831E_55%,#14A23A_100%)]" aria-hidden>
        {/* Soft arcs and an orange glow, matching the dashboard banners. */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 600 900">
          <path d="M600 0 C 470 160, 420 330, 600 470 Z" fill="rgba(255,255,255,0.07)" />
          <path d="M0 900 C 140 700, 360 640, 600 700 L 600 900 Z" fill="rgba(255,255,255,0.06)" />
        </svg>
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-brand/25 blur-3xl" />
        <div className="relative max-w-[440px]">
          <div className="flex items-center gap-3 mb-10">
            <Image src="/images/mark.png" alt="" width={52} height={52} className="w-[52px] h-[52px] rounded-full ring-4 ring-white/15" priority />
            <span className="text-[26px] font-bold tracking-[-0.02em]">LinkMart</span>
          </div>
          <p className="text-[34px] leading-[1.15] font-semibold tracking-[-0.02em] text-balance">
            Book Kenya’s hospitality vendors in one place.
          </p>
          <ul className="mt-8 space-y-3.5">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[15px] text-white/90">
                <span className="mt-0.5 w-6 h-6 rounded-full bg-brand text-on-brand flex items-center justify-center shrink-0"><Check size={14} strokeWidth={3} /></span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="flex flex-col min-h-[100dvh] px-4 sm:px-10 py-5 sm:py-6">
        <div className="flex items-center justify-between">
          <Link href="/store" className="inline-flex items-center gap-2 text-[14px] font-semibold text-text-secondary no-underline hover:text-primary">
            <ArrowLeft size={16} aria-hidden /> Back to store
          </Link>
          <Link href="/store" className="lg:hidden flex items-center gap-2 no-underline" aria-label="LinkMart home">
            <Image src="/images/mark.png" alt="" width={30} height={30} className="w-[30px] h-[30px] rounded-full" />
            <span className="text-[18px] font-bold text-primary">LinkMart</span>
          </Link>
        </div>
        <div className="flex-1 flex items-center justify-center py-8">
          <div className="w-full max-w-[460px] bg-card border border-border rounded-2xl shadow-[0_12px_32px_-16px_rgba(3,2,7,0.18)] px-5 py-7 sm:px-9 sm:py-9">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
