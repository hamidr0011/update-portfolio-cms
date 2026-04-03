"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProjectCard } from "@/components/sections/project-card";
import { SectionTitle } from "@/components/sections/section-title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { getProjects } from "@/lib/api";

export default function ProjectsPage() {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("all");
  const [sort, setSort] = useState("recent");

  const { data, isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: getProjects,
  });

  const tags = useMemo(() => {
    const set = new Set<string>();
    data?.forEach((project) => project.technologies.forEach((tech) => set.add(tech)));
    return ["all", ...Array.from(set)];
  }, [data]);

  const filtered = useMemo(() => {
    const items = [...(data ?? [])]
      .filter((project) =>
        `${project.title} ${project.description}`.toLowerCase().includes(query.toLowerCase()),
      )
      .filter((project) => (tag === "all" ? true : project.technologies.includes(tag)));

    if (sort === "alphabetical") {
      items.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      items.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    }

    return items;
  }, [data, query, sort, tag]);

  return (
    <div className="space-y-8">
      <SectionTitle title="Projects" description="Filter by stack, search by keyword, and inspect implementation details." />

      <div className="grid gap-4 border border-[var(--color-border)] bg-[var(--color-surface)] p-4 md:grid-cols-3">
        <Input
          id="project-search"
          label="Search"
          placeholder="Search by title or description"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Select id="project-tag" label="Technology" value={tag} onChange={(event) => setTag(event.target.value)}>
          {tags.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Select>
        <Select id="project-sort" label="Sort" value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="recent">Recent first</option>
          <option value="alphabetical">Alphabetical</option>
        </Select>
        <div className="md:col-span-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setQuery("");
              setTag("all");
              setSort("recent");
            }}
          >
            Clear Filters
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-72 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 ? (
        <p className="text-sm text-[var(--color-muted)]">No projects match your filter yet.</p>
      ) : null}
    </div>
  );
}
