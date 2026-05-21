import { getTenantContext } from '@/lib/auth/session';
import { Sidebar } from '@/components/app/sidebar';
import { MobileNav } from '@/components/app/mobile-nav';
import { Topbar } from '@/components/app/topbar';

/**
 * Authenticated app shell. Resolves the tenant context (redirecting to
 * /login or /onboarding as needed) and frames every in-app page.
 */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getTenantContext();

  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          tenantName={ctx.tenantName}
          userName={(ctx.user.user_metadata?.full_name as string) ?? ''}
          userEmail={ctx.user.email ?? ''}
        />
        <main className="flex-1 pb-20 md:pb-0">{children}</main>
      </div>
      <MobileNav />
    </div>
  );
}
