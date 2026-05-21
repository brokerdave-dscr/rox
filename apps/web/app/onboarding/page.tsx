import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { requireUser } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { Logo } from '@/components/brand/logo';
import { OnboardingForm } from '@/components/onboarding/onboarding-form';

export const metadata: Metadata = { title: 'Welcome to Rox' };

export default async function OnboardingPage() {
  const user = await requireUser();

  // Already part of a salon? Skip straight to the dashboard.
  const supabase = await createSupabaseServerClient();
  const { data: membership } = await supabase
    .from('tenant_members')
    .select('id')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .maybeSingle();

  if (membership) redirect('/dashboard');

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-16 items-center px-6">
        <Link href="/" aria-label="Rox home">
          <Logo />
        </Link>
      </header>
      <div className="flex flex-1 items-center justify-center px-6 pb-16">
        <OnboardingForm />
      </div>
    </div>
  );
}
