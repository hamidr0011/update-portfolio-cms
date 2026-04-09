"use client";

import * as Toast from "@radix-ui/react-toast";
import { useToastStore } from "@/store/toast-store";
import { cn } from "@/lib/utils";

const toneMap: Record<string, string> = {
  success: "border-[var(--color-success)]",
  error: "border-[var(--color-error)]",
  info: "border-[var(--color-primary)]",
  warning: "border-[var(--color-warning)]",
};

export function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts);
  const dismissToast = useToastStore((state) => state.dismissToast);

  return (
    <Toast.Provider swipeDirection="right" duration={5000}>
      {toasts.map((toast) => (
        <Toast.Root
          key={toast.id}
          open
          onOpenChange={(open) => {
            if (!open) dismissToast(toast.id);
          }}
          className={cn(
            "mb-3 w-[320px] rounded-[24px] border-l-4 border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[var(--color-text)] shadow-lg",
            toneMap[toast.kind],
          )}
        >
          <Toast.Title className="text-sm font-semibold">{toast.title}</Toast.Title>
          {toast.description ? (
            <Toast.Description className="mt-1 text-xs text-[var(--color-muted)]">
              {toast.description}
            </Toast.Description>
          ) : null}
        </Toast.Root>
      ))}
      <Toast.Viewport className="fixed top-4 right-4 z-50 outline-none" />
    </Toast.Provider>
  );
}

export function useToast() {
  const pushToast = useToastStore((state) => state.pushToast);
  return { pushToast };
}
