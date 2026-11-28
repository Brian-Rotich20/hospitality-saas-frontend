'use client';

// Shared signed-in shell for the customer, vendor, admin and messaging areas: the public
// green navbar on top, a floating sidebar card beside the content (collapsible to an icon
// rail, remembered per browser), a bottom dock on phones, and the site footer.

import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { NavBar } from './NavBar';
import { Footer } from './Footer';
import { MobileNav, Sidebar, isConversation } from './Sidebar';
import { useAuth } from '../../lib/auth/auth.context';
import { VendorStatusBanner } from '../vendor/VendorStatusBanner';

const COLLAPSED_KEY = 'lm.sidebar.collapsed';

/** `width` is kept for callers; the content column now fills the space beside the sidebar. */
export function AppShell({ children }: { children: React.ReactNode; width?: number }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();
  const pathname = usePathname();
  const conversation = isConversation(pathname);

  // Storage can be unavailable (private mode), which just means "expanded".
  useEffect(() => {
    try { setCollapsed(window.localStorage.getItem(COLLAPSED_KEY) === '1'); } catch { /* ignore */ }
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  const toggleCollapsed = useCallback(() => {
    setCollapsed((c) => {
      try { window.localStorage.setItem(COLLAPSED_KEY, c ? '0' : '1'); } catch { /* ignore */ }
      return !c;
    });
  }, []);
  const close = useCallback(() => setOpen(false), []);
  const openMenu = useCallback(() => setOpen(true), []);

  return (
    <div className={`min-h-screen flex flex-col bg-page ${conversation ? '' : 'pb-16 lg:pb-0'}`}>
      <NavBar onMenu={openMenu} />
      <div className="flex-1 bg-[linear-gradient(180deg,#DCEFE1_0%,var(--color-page)_360px)]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 lg:py-8 flex gap-6 lg:gap-8 items-start">
          <Sidebar collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
          <main id="main" className="flex-1 min-w-0">
            {user?.role === 'vendor' && <VendorStatusBanner />}
            {children}
          </main>
        </div>
      </div>
      {!conversation && <Footer />}
      <MobileNav mobileOpen={open} onMobileClose={close} onMobileOpen={openMenu} />
    </div>
  );
}
