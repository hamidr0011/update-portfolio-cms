import { cn } from "@/lib/utils";

export function Table({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="overflow-x-auto rounded-[32px] border border-[var(--color-border)] bg-[var(--color-surface)]">
      <table className={cn("min-w-full border-collapse text-sm", className)}>{children}</table>
    </div>
  );
}

export function Th({ children }: { children?: React.ReactNode }) {
  return (
    <th className="border-b border-[var(--color-border)] px-3 py-3 text-left font-semibold text-[var(--color-text)]">
      {children}
    </th>
  );
}

export function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={cn("border-b border-[var(--color-border)] px-3 py-3 text-[var(--color-muted)]", className)}>{children}</td>;
}
