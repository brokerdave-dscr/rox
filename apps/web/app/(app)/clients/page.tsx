import type { Metadata } from 'next';
import { Users } from 'lucide-react';
import { ComingSoon } from '@/components/app/coming-soon';

export const metadata: Metadata = { title: 'Clients' };

export default function ClientsPage() {
  return (
    <ComingSoon
      title="Clients"
      subtitle="Profiles, visit history, notes and rebooking scores."
      icon={Users}
      week="Roadmap · Week 6"
    >
      The client CRM — profiles, photos, communication log, lifetime value and
      AI rebooking scores — lands in week 6.
    </ComingSoon>
  );
}
