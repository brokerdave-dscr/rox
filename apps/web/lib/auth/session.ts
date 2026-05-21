import 'server-only';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import type { User } from '@supabase/supabase-js';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { atLeast, type Role } from './rbac';

export type TenantContext = {
  user: User;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  locationId: string | null;
  role: Role;
  onboardingStep: number;
};

/** The current auth user, or null. Memoized per request. */
export const getUser = cache(async (): Promise<User | null> => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/** Require an authenticated user; redirect to /login otherwise. */
export async function requireUser(): Promise<User> {
  const user = await getUser();
  if (!user) redirect('/login');
  return user;
}

/**
 * Resolve the active tenant context for the current user. Memoized per
 * request. Redirects unauthenticated users to /login and members with no
 * tenant to /onboarding.
 */
export const getTenantContext = cache(async (): Promise<TenantContext> => {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();

  const { data: membership } = await supabase
    .from('tenant_members')
    .select(
      'role, default_location_id, tenant:tenants(id, name, slug, onboarding_step)',
    )
    .eq('user_id', user.id)
    .eq('status', 'active')
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  const tenant = (membership as { tenant?: Record<string, unknown> } | null)
    ?.tenant;

  if (!membership || !tenant) redirect('/onboarding');

  return {
    user,
    tenantId: tenant.id as string,
    tenantName: tenant.name as string,
    tenantSlug: tenant.slug as string,
    locationId: (membership.default_location_id as string | null) ?? null,
    role: membership.role as Role,
    onboardingStep: (tenant.onboarding_step as number) ?? 0,
  };
});

/**
 * Guard for Server Actions and pages: ensures the current user holds at
 * least `minimum` role within their active tenant.
 */
export async function requireRole(minimum: Role): Promise<TenantContext> {
  const ctx = await getTenantContext();
  if (!atLeast(ctx.role, minimum)) {
    throw new Error('Forbidden: insufficient permissions.');
  }
  return ctx;
}
