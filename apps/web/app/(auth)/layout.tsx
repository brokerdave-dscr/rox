import Link from 'next/link';
import { Logo } from '@/components/brand/logo';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* form side */}
      <div className="flex flex-col px-6 py-8">
        <Link href="/" aria-label="Rox home" className="w-fit">
          <Logo />
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>

      {/* brand side */}
      <div className="relative hidden overflow-hidden bg-primary lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_30%_20%,oklch(0.58_0.21_290_/_55%),transparent)]" />
        <div className="relative flex h-full flex-col justify-end gap-3 p-12 text-primary-foreground">
          <p className="text-2xl font-semibold leading-snug text-balance">
            “I finally found salon software that isn’t stressful.”
          </p>
          <p className="text-sm text-primary-foreground/60">
            Calm, fast and mobile-first. Set up in under 10 minutes.
          </p>
        </div>
      </div>
    </div>
  );
}
