import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';

/** A single KPI tile for the dashboard snapshot row. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default',
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: 'default' | 'success' | 'warning';
}) {
  const toneClass = {
    default: 'text-brand bg-accent',
    success: 'text-success bg-success/12',
    warning: 'text-warning bg-warning/15',
  }[tone];

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={`grid size-8 place-items-center rounded-lg ${toneClass}`}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}
