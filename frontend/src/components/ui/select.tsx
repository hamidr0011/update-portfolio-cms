import { SelectHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
  label?: string;
  requiredField?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, error, label, requiredField, id, children, ...props },
  ref,
) {
  return (
    <div className="space-y-2">
      {label ? (
        <label htmlFor={id} className="block text-sm font-medium text-[var(--color-text)]">
          {label}
          {requiredField ? <span className="ml-1 text-[var(--color-error)]">*</span> : null}
        </label>
      ) : null}
      <select
        id={id}
        ref={ref}
        className={cn(
          "w-full min-h-11 rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm text-[var(--color-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]",
          error ? "border-[var(--color-error)]" : "",
          className,
        )}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p id={`${id}-error`} className="text-sm text-[var(--color-error)]">
          {error}
        </p>
      ) : null}
    </div>
  );
});
