import type { Metadata } from 'next';
import {
  CalendarPlus,
  CalendarDays,
  DollarSign,
  Sparkles,
  TriangleAlert,
  UserPlus,
} from 'lucide-react';
import { getTenantContext } from '@/lib/auth/session';
import { getDashboardData } from '@/server/queries/dashboard';
import { formatCurrency } from '@/lib/utils';
import { statusMeta } from '@/lib/appointments';
import { PageHeader } from '@/components/app/page-header';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Dashboard' };

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function time(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default async function DashboardPage() {
  const ctx = await getTenantContext();
  const data = await getDashboardData(ctx.tenantId);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <PageHeader
        title={`${greeting()} 👋`}
        subtitle={`Here's how ${ctx.tenantName} is doing today.`}
        action={
          <Button asChild>
            <Link href="/calendar">
              <CalendarPlus className="size-4" /> New appointment
            </Link>
          </Button>
        }
      />

      {/* KPI snapshot */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Revenue today"
          value={formatCurrency(data.todayRevenueCents)}
          icon={DollarSign}
          tone="success"
          hint="Collected payments"
        />
        <StatCard
          label="Appointments"
          value={String(data.appointmentsToday)}
          icon={CalendarDays}
          hint="Booked for today"
        />
        <StatCard
          label="No-shows"
          value={String(data.noShowsToday)}
          icon={TriangleAlert}
          tone={data.noShowsToday > 0 ? 'warning' : 'default'}
          hint="Today"
        />
        <StatCard
          label="Rebooking due"
          value={String(data.rebookingDue)}
          icon={UserPlus}
          hint="Clients to reach out to"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's schedule */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Today’s schedule</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/calendar">Open calendar</Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {data.schedule.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-5 py-14 text-center">
                <CalendarDays className="size-8 text-muted-foreground/60" />
                <p className="text-sm font-medium">No appointments yet</p>
                <p className="max-w-xs text-sm text-muted-foreground">
                  Once your calendar fills up, today’s bookings will appear
                  here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {data.schedule.map((appt) => {
                  const meta = statusMeta(appt.status);
                  return (
                    <li
                      key={appt.id}
                      className="flex items-center gap-4 px-5 py-3.5"
                    >
                      <div className="w-16 shrink-0 text-sm font-medium tabular-nums">
                        {time(appt.startsAt)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {appt.clientName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          with {appt.staffName}
                        </p>
                      </div>
                      <Badge variant={meta.variant}>{meta.label}</Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* AI insights */}
        <Card>
          <CardHeader className="flex-row items-center gap-2">
            <span className="grid size-6 place-items-center rounded-md bg-brand text-brand-foreground">
              <Sparkles className="size-3.5" />
            </span>
            <CardTitle>AI insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Insight
              tone="brand"
              text="Connect SMS to unlock automated reminders and no-show recovery."
            />
            <Insight
              tone="muted"
              text="Rebooking insights appear here once clients start visiting."
            />
            <Button asChild variant="outline" className="w-full">
              <Link href="/settings/salon">Finish setup</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Insight({ text, tone }: { text: string; tone: 'brand' | 'muted' }) {
  return (
    <div
      className={`rounded-lg px-3.5 py-3 text-sm ${
        tone === 'brand'
          ? 'bg-accent text-accent-foreground'
          : 'bg-secondary text-muted-foreground'
      }`}
    >
      {text}
    </div>
  );
}
