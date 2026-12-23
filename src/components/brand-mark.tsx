import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "bg-gradient-primary inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-primary-foreground shadow-elevated",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="size-5" fill="currentColor">
        <path d="M32 10l5.2 14.8L52 30l-14.8 5.2L32 50l-5.2-14.8L12 30l14.8-5.2z" />
        <circle cx="49" cy="48" r="4" opacity=".85" />
      </svg>
    </span>
  );
}
