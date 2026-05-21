import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from './page-header';

/** Placeholder for in-app screens scheduled in the MVP-1 roadmap. */
export function ComingSoon({
  title,
  subtitle,
  icon: Icon,
  week,
  children,
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  week: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <PageHeader title={title} subtitle={subtitle} />
      <Card className="flex flex-col items-center gap-3 px-6 py-20 text-center">
        <span className="grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
          <Icon className="size-6" />
        </span>
        <Badge variant="brand">{week}</Badge>
        <p className="max-w-md text-sm text-muted-foreground">
          {children ??
            'This screen is part of the MVP-1 roadmap. The data model, routes and shell are already in place.'}
        </p>
      </Card>
    </div>
  );
}
