import type { Metadata } from 'next';
import { MessageSquareText } from 'lucide-react';
import { ComingSoon } from '@/components/app/coming-soon';

export const metadata: Metadata = { title: 'Messages' };

export default function MessagesPage() {
  return (
    <ComingSoon
      title="Messages"
      subtitle="Two-way SMS with AI-drafted replies."
      icon={MessageSquareText}
      week="Roadmap · Weeks 8–9"
    >
      The threaded SMS inbox with Twilio two-way messaging and AI smart replies
      lands in weeks 8–9.
    </ComingSoon>
  );
}
