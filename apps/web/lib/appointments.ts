import type { BadgeProps } from '@/components/ui/badge';

export type AppointmentStatus =
  | 'booked'
  | 'confirmed'
  | 'checked_in'
  | 'completed'
  | 'no_show'
  | 'canceled';

/** Display label + badge variant for an appointment status. */
export const STATUS_META: Record<
  AppointmentStatus,
  { label: string; variant: NonNullable<BadgeProps['variant']> }
> = {
  booked: { label: 'Booked', variant: 'brand' },
  confirmed: { label: 'Confirmed', variant: 'success' },
  checked_in: { label: 'Checked in', variant: 'success' },
  completed: { label: 'Completed', variant: 'neutral' },
  no_show: { label: 'No-show', variant: 'destructive' },
  canceled: { label: 'Canceled', variant: 'outline' },
};

export function statusMeta(status: string) {
  return (
    STATUS_META[status as AppointmentStatus] ?? {
      label: status,
      variant: 'neutral' as const,
    }
  );
}
