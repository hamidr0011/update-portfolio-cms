"use client";

import { Bars3Icon } from "@heroicons/react/24/outline";
import { usePathname } from "next/navigation";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/ui-store";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const toggle = useUiStore((state) => state.toggleAdminSidebar);

  if (pathname === "/admin/login") {
    return <main className="min-h-screen bg-[var(--color-bg)]">{children}</main>;
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <AdminSidebar />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 mx-3 mt-2 rounded-[28px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 lg:hidden">
          <Button variant="secondary" onClick={toggle} aria-label="Toggle admin sidebar">
            <Bars3Icon className="h-5 w-5" />
            Menu
          </Button>
        </header>
        <main className="px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}
