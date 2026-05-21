import { Logo } from '@/components/brand/logo';
import { UserMenu } from './user-menu';

/** Sticky top bar — salon name on desktop, brand mark on mobile. */
export function Topbar({
  tenantName,
  userName,
  userEmail,
}: {
  tenantName: string;
  userName: string;
  userEmail: string;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-xl md:px-6">
      <div className="flex items-center gap-2">
        <span className="md:hidden">
          <Logo showWord={false} />
        </span>
        <span className="text-sm font-semibold tracking-tight">
          {tenantName}
        </span>
      </div>
      <UserMenu name={userName} email={userEmail} />
    </header>
  );
}
