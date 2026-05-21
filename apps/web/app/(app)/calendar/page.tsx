import type { Metadata } from 'next';
import { CalendarDays } from 'lucide-react';
import { ComingSoon } from '@/components/app/coming-soon';

export const metadata: Metadata = { title: 'Calendar' };

export default function CalendarPage() {
  return (
    <ComingSoon
      title="Calendar"
      subtitle="Drag-and-drop scheduling across your whole team."
      icon={CalendarDays}
      week="Roadmap · Weeks 4–5"
    >
      The smart calendar — day, 3-day and week views with drag-to-reschedule,
      buffer times and live conflict detection — lands in weeks 4–5.
    </ComingSoon>
  );
}
