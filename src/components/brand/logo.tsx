import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn("size-9 shrink-0", className)}
      role="img"
      aria-label="WedPlan logo"
    >
      <rect width="40" height="40" rx="11" fill="#9f1239" />
      <path
        d="M20 29C11 23 9.5 19 9.5 16C9.5 13 11.8 11 14.5 11C17 11 19 12.5 20 14.5C21 12.5 23 11 25.5 11C28.2 11 30.5 13 30.5 16C30.5 19 29 23 20 29Z"
        fill="#fff1f2"
      />
    </svg>
  );
}

export function Logo({ className, showTagline = true }: { className?: string; showTagline?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-heading text-xl font-bold tracking-tight text-foreground">WedPlan</span>
        {showTagline && (
          <span className="mt-1 text-[0.6rem] font-medium uppercase tracking-[0.18em] text-rose-800">
            Wedding Marketplace
          </span>
        )}
      </span>
    </span>
  );
}