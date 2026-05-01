"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui-store";

const items = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/blog", label: "Blog" },
  { href: "/admin/contacts", label: "Contacts" },
  { href: "/admin/homepage", label: "Homepage" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const adminSidebarOpen = useUiStore((state) => state.adminSidebarOpen);
  const close = useUiStore((state) => state.closeAdminSidebar);

  const logout = () => {
    document.cookie = "admin_token=; path=/; max-age=0; samesite=lax";
    router.push("/admin/login");
  };

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 rounded-r-[36px] border border-[var(--color-border)] bg-[var(--color-bg-solid)] p-4 text-[var(--color-text-inverse)] shadow-xl transition-transform lg:translate-x-0",
        adminSidebarOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="mb-6 border-b border-[var(--color-border)] pb-4">
        <h2 className="text-lg font-semibold">Admin Panel</h2>
      </div>

      <nav className="space-y-2" aria-label="Admin navigation">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "block rounded-full border border-transparent px-4 py-2 text-sm",
                active && "border-[var(--color-primary)] bg-[var(--color-surface-3)]",
              )}
              onClick={close}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        className="absolute bottom-4 left-4 rounded-full border border-[var(--color-border)] px-3 py-1 text-sm text-[var(--color-muted)]"
        onClick={logout}
      >
        Logout
      </button>
    </aside>
  );
}
