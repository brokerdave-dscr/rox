'use server';

import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

function slugify(name: string) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'salon'}-${suffix}`;
}

export type OnboardingResult = { error: string } | void;

/**
 * Bootstrap a brand-new salon: tenant + primary location + owner
 * membership + a published booking page. Uses the service-role client
 * because the signing-up user is not yet a member of any tenant.
 */
export async function createSalon(
  _prev: OnboardingResult,
  formData: FormData,
): Promise<OnboardingResult> {
  const user = await requireUser();

  const name = String(formData.get('name') ?? '').trim();
  const timezone = String(formData.get('timezone') ?? 'America/New_York');
  const phone = String(formData.get('phone') ?? '').trim();

  if (name.length < 2) return { error: 'Please enter your salon name.' };

  const admin = createSupabaseAdminClient();
  const slug = slugify(name);

  const { data: tenant, error: tenantErr } = await admin
    .from('tenants')
    .insert({ name, slug, timezone, onboarding_step: 1 })
    .select('id')
    .single();

  if (tenantErr || !tenant) {
    return { error: 'Could not create your salon. Please try again.' };
  }
  const tenantId = (tenant as { id: string }).id;

  const { data: location, error: locErr } = await admin
    .from('locations')
    .insert({
      tenant_id: tenantId,
      name,
      timezone,
      phone: phone || null,
      is_primary: true,
    })
    .select('id')
    .single();

  if (locErr || !location) {
    return { error: 'Could not create your location. Please try again.' };
  }

  const { error: memberErr } = await admin.from('tenant_members').insert({
    tenant_id: tenantId,
    user_id: user.id,
    role: 'owner',
    status: 'active',
    default_location_id: (location as { id: string }).id,
  });

  if (memberErr) {
    return { error: 'Could not finish setup. Please try again.' };
  }

  await admin.from('booking_pages').insert({
    tenant_id: tenantId,
    slug,
    blurb: `Book your next appointment with ${name}.`,
    is_published: false,
  });

  redirect('/dashboard');
}
