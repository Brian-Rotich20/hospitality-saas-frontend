// "My Profile" for vendors: one place for the business profile (what customers see) and the
// personal account (sign-in details), shown as two tabs over the two existing pages.

import { HeroBanner, LinkTabs } from '../ui/Dashboard';

export function ProfileHeader({ active }: { active: 'business' | 'account' }) {
  return (
    <div className="space-y-4 mb-5">
      <HeroBanner title="My Profile"
        subtitle={active === 'business'
          ? 'How your business appears to customers on every listing.'
          : 'Your personal details and sign-in, separate from your business profile.'} />
      <LinkTabs label="Profile sections" active={active}
        tabs={[
          { key: 'business', label: 'Business profile', href: '/vendor/settings/profile' },
          { key: 'account', label: 'Account & sign-in', href: '/vendor/settings/account' },
        ]} />
    </div>
  );
}
