export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-[var(--color-surface-2)] ${className ?? "h-4 w-full"}`}
      aria-hidden="true"
    />
  );
}
