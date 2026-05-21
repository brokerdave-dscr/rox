import type { Metadata } from 'next';
import { Settings } from 'lucide-react';
import { ComingSoon } from '@/components/app/coming-soon';

export const metadata: Metadata = { title: 'Salon settings' };

export default function SalonSettingsPage() {
  return (
    <ComingSoon
      title="Settings"
      subtitle="Salon profile, services, staff, booking page and billing."
      icon={Settings}
      week="Roadmap · Weeks 3 & 10"
    >
      Services, staff, hours, branded booking page and Stripe billing settings
      land across weeks 3 and 10.
    </ComingSoon>
  );
}
