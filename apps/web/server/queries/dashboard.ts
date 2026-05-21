import 'server-only';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export type DashboardAppointment = {
  id: string;
  startsAt: string;
  endsAt: string;
  status: string;
  clientName: string;
  staffName: string;
};

export type DashboardData = {
  todayRevenueCents: number;
  appointmentsToday: number;
  noShowsToday: number;
  rebookingDue: number;
  schedule: DashboardAppointment[];
};

const EMPTY: DashboardData = {
  todayRevenueCents: 0,
  appointmentsToday: 0,
  noShowsToday: 0,
  rebookingDue: 0,
  schedule: [],
};

/**
 * Dashboard snapshot for a tenant. Degrades gracefully to an empty state
 * if the database is not yet provisioned.
 */
export async function getDashboardData(
  tenantId: string,
): Promise<DashboardData> {
  try {
    const supabase = await createSupabaseServerClient();
    const now = new Date();
    const dayStart = new Date(now);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const { data: rows, error } = await supabase
      .from('appointments')
      .select(
        'id, starts_at, ends_at, status, client:clients(first_name, last_name), staff:staff_profiles(display_name)',
      )
      .eq('tenant_id', tenantId)
      .gte('starts_at', dayStart.toISOString())
      .lt('starts_at', dayEnd.toISOString())
      .order('starts_at', { ascending: true });

    if (error) return EMPTY;

    type Row = {
      id: string;
      starts_at: string;
      ends_at: string;
      status: string;
      client: { first_name?: string; last_name?: string } | null;
      staff: { display_name?: string } | null;
    };
    const appts = (rows ?? []) as unknown as Row[];

    const schedule: DashboardAppointment[] = appts.map((a) => ({
      id: a.id,
      startsAt: a.starts_at,
      endsAt: a.ends_at,
      status: a.status,
      clientName:
        [a.client?.first_name, a.client?.last_name].filter(Boolean).join(' ') ||
        'Walk-in',
      staffName: a.staff?.display_name ?? 'Unassigned',
    }));

    const { data: payments } = await supabase
      .from('payments')
      .select('amount_cents, type, status')
      .eq('tenant_id', tenantId)
      .gte('created_at', dayStart.toISOString())
      .lt('created_at', dayEnd.toISOString());

    const todayRevenueCents = ((payments ?? []) as { amount_cents: number; type: string; status: string }[])
      .filter((p) => p.status === 'succeeded' && p.type !== 'refund')
      .reduce((sum, p) => sum + Number(p.amount_cents), 0);

    return {
      todayRevenueCents,
      appointmentsToday: schedule.filter((s) => s.status !== 'canceled').length,
      noShowsToday: schedule.filter((s) => s.status === 'no_show').length,
      rebookingDue: 0,
      schedule,
    };
  } catch {
    return EMPTY;
  }
}
