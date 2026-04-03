"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BlogCard } from "@/components/sections/blog-card";
import { SectionTitle } from "@/components/sections/section-title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { getBlogPosts } from "@/lib/api";

const PAGE_SIZE = 6;

export default function BlogPage() {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("all");
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["blog-posts"],
    queryFn: getBlogPosts,
  });

  const tags = useMemo(() => {
    const set = new Set<string>();
    data?.forEach((post) => post.tags.forEach((entry) => set.add(entry)));
    return ["all", ...Array.from(set)];
  }, [data]);

  const filtered = useMemo(() => {
    const items = [...(data ?? [])]
      .filter((post) => post.title.toLowerCase().includes(query.toLowerCase()))
      .filter((post) => (tag === "all" ? true : post.tags.includes(tag)));

    if (sort === "oldest") {
      items.sort((a, b) => +new Date(a.publishDate ?? a.createdAt) - +new Date(b.publishDate ?? b.createdAt));
    } else {
      items.sort((a, b) => +new Date(b.publishDate ?? b.createdAt) - +new Date(a.publishDate ?? a.createdAt));
    }

    return items;
  }, [data, query, tag, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-8">
      <SectionTitle title="Articles" description="Technical writing on engineering, AI, and data systems." />
      <div className="grid gap-4 border border-[var(--color-border)] bg-[var(--color-surface)] p-4 md:grid-cols-3">
        <Input
          id="blog-search"
          label="Search"
          placeholder="Search by title"
          value={query}
          onChange={(event) => {
            setPage(1);
            setQuery(event.target.value);
          }}
        />
        <Select
          id="blog-tag"
          label="Tag"
          value={tag}
          onChange={(event) => {
            setPage(1);
            setTag(event.target.value);
          }}
        >
          {tags.map((entry) => (
            <option key={entry} value={entry}>
              {entry}
            </option>
          ))}
        </Select>
        <Select id="blog-sort" label="Sort" value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="recent">Recent first</option>
          <option value="oldest">Oldest first</option>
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
        <div className="grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-72 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {paged.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-4">
        <p className="text-sm text-[var(--color-muted)]">Page {page} of {totalPages}</p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setPage((prev) => Math.max(1, prev - 1))} disabled={page === 1}>
            Previous
          </Button>
          <Button variant="secondary" onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))} disabled={page === totalPages}>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
