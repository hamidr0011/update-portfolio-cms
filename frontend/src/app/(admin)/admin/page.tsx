"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboardStats, getRecentActivity } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function AdminDashboardPage() {
  const statsQuery = useQuery({
    queryKey: ["admin-stats"],
    queryFn: getDashboardStats,
  });

  const activityQuery = useQuery({
    queryKey: ["admin-activity"],
    queryFn: getRecentActivity,
  });

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold">Welcome, Admin</h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Manage projects, blogs, homepage content, and account settings.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="text-sm text-[var(--color-muted)]">Total Projects</p>
          <p className="mt-2 text-3xl font-bold">{statsQuery.data?.totalProjects ?? "-"}</p>
        </div>
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="text-sm text-[var(--color-muted)]">Total Blog Posts</p>
          <p className="mt-2 text-3xl font-bold">{statsQuery.data?.totalBlogPosts ?? "-"}</p>
        </div>
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="text-sm text-[var(--color-muted)]">Total Contacts</p>
          <p className="mt-2 text-3xl font-bold">{statsQuery.data?.totalContacts ?? "-"}</p>
        </div>
      </section>

      <section className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <h2 className="text-xl font-semibold">Recent Activity</h2>
        <ul className="mt-4 space-y-3">
          {(activityQuery.data ?? []).slice(0, 5).map((item) => (
            <li key={item.id} className="border-l-2 border-[var(--color-primary)] pl-3 text-sm">
              <p>
                {item.title} ({item.type}) was {item.action}
              </p>
              <p className="text-xs text-[var(--color-muted)]">{formatDate(item.at)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
