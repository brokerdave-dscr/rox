import { cn } from '@/lib/utils';

/** The Rox wordmark — a soft rounded glyph plus the name. */
export function Logo({
  className,
  showWord = true,
}: {
  className?: string;
  showWord?: boolean;
}) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <span
        aria-hidden
        className="grid size-7 place-items-center rounded-[0.55rem] bg-brand text-brand-foreground"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none">
          <path
            d="M6 18V6h6.5a4 4 0 0 1 1.4 7.74L18 18h-3.6l-3.2-4H9v4H6Z"
            fill="currentColor"
          />
        </svg>
      </span>
      {showWord && (
        <span className="text-lg font-semibold tracking-tight">Rox</span>
      )}
    </span>
  );
}
