"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, Td, Th } from "@/components/ui/table";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { createBlogPost, deleteBlogPost, getBlogPosts, updateBlogPost } from "@/lib/api";
import { slugify } from "@/lib/utils";
import { BlogPost } from "@/types";

const blogEditorSchema = z.object({
  title: z.string().min(3, "Title is required.").max(120),
  excerpt: z.string().max(200).optional(),
  featuredImage: z.string().optional(),
  content: z.string().min(20, "Add article content."),
  contentFormat: z.enum(["markdown", "html", "code"]),
  tagsText: z.string().min(2, "Add at least one tag."),
  category: z.string().optional(),
  status: z.enum(["draft", "published"]),
  publishDate: z.string().optional(),
  seoDescription: z.string().optional(),
  slug: z.string().min(3, "Slug is required."),
});

type BlogEditorFormValues = z.infer<typeof blogEditorSchema>;

const emptyValues: BlogEditorFormValues = {
  title: "",
  excerpt: "",
  featuredImage: "",
  content: "",
  contentFormat: "markdown",
  tagsText: "",
  category: "",
  status: "draft",
  publishDate: "",
  seoDescription: "",
  slug: "",
};

export default function AdminBlogPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [search, setSearch] = useState("");
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const { data } = useQuery({
    queryKey: ["admin-blog-posts"],
    queryFn: getBlogPosts,
  });

  const form = useForm<BlogEditorFormValues>({
    resolver: zodResolver(blogEditorSchema),
    mode: "onBlur",
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (!selectedPost) {
      form.reset(emptyValues);
      return;
    }

    form.reset({
      title: selectedPost.title,
      excerpt: selectedPost.excerpt ?? "",
      featuredImage: selectedPost.featuredImage ?? "",
      content: selectedPost.content,
      contentFormat: selectedPost.contentFormat ?? "markdown",
      tagsText: selectedPost.tags.join(", "),
      category: selectedPost.category ?? "",
      status: selectedPost.status,
      publishDate: selectedPost.publishDate ?? "",
      seoDescription: selectedPost.seoDescription ?? "",
      slug: selectedPost.slug,
    });
  }, [form, selectedPost]);

  const filteredPosts = useMemo(() => {
    return (data ?? []).filter((post) => {
      const haystack = `${post.title} ${post.excerpt ?? ""} ${post.tags.join(" ")} ${post.category ?? ""}`.toLowerCase();
      return haystack.includes(search.toLowerCase());
    });
  }, [data, search]);

  const saveMutation = useMutation({
    mutationFn: async (values: BlogEditorFormValues) => {
      const tags = values.tagsText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const payload = {
        title: values.title,
        excerpt: values.excerpt || undefined,
        featuredImage: values.featuredImage || undefined,
        content: values.content,
        contentFormat: values.contentFormat,
        tags,
        category: values.category || undefined,
        status: values.status,
        publishDate: values.publishDate || undefined,
        seoDescription: values.seoDescription || undefined,
        slug: values.slug || slugify(values.title),
      };

      if (selectedPost) {
        return updateBlogPost(selectedPost.id, payload);
      }

      return createBlogPost({
        ...payload,
        id: slugify(values.title),
        author: "Hamid",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      await queryClient.invalidateQueries({ queryKey: ["blog-posts"] });
      pushToast({
        kind: "success",
        title: selectedPost ? "Blog post updated successfully" : "Blog post added successfully",
      });
      setSelectedPost(null);
      form.reset(emptyValues);
    },
    onError: () => {
      pushToast({
        kind: "error",
        title: "Could not save blog post",
        description: "Please review the post and try again.",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (postId: string) => deleteBlogPost(postId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      await queryClient.invalidateQueries({ queryKey: ["blog-posts"] });
      pushToast({ kind: "success", title: "Blog post deleted" });
    },
    onError: () => {
      pushToast({
        kind: "error",
        title: "Could not delete blog post",
        description: "Please try again.",
      });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (postIds: string[]) => Promise.all(postIds.map((postId) => deleteBlogPost(postId))),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      await queryClient.invalidateQueries({ queryKey: ["blog-posts"] });
      pushToast({ kind: "success", title: "Selected blog posts deleted" });
      setSelectedIds([]);
    },
    onError: () => {
      pushToast({
        kind: "error",
        title: "Bulk delete failed",
        description: "Please retry the deletion.",
      });
    },
  });

  return (
    <div className="grid gap-8 xl:grid-cols-[1.3fr_0.9fr]">
      <section className="space-y-4">
        <div>
          <h1 className="text-3xl font-semibold">Blog</h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Manage articles, drafts, tags, and publishing details.
          </p>
        </div>

        <Input
          id="blog-admin-search"
          label="Search posts"
          placeholder="Search by title, excerpt, category, or tag"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-[var(--color-muted)]">{selectedIds.length} selected</p>
          <Button
            variant="danger"
            disabled={selectedIds.length === 0 || bulkDeleteMutation.isPending}
            onClick={() => setBulkDeleteOpen(true)}
          >
            Delete Selected
          </Button>
        </div>

        <Table>
          <thead>
            <tr>
              <Th />
              <Th>Title</Th>
              <Th>Status</Th>
              <Th>Date</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filteredPosts.map((post) => (
              <tr key={post.id}>
                <Td>
                  <input
                    type="checkbox"
                    aria-label={`Select blog post ${post.title}`}
                    title={`Select blog post ${post.title}`}
                    checked={selectedIds.includes(post.id)}
                    onChange={(event) => {
                      setSelectedIds((current) =>
                        event.target.checked ? [...current, post.id] : current.filter((item) => item !== post.id),
                      );
                    }}
                  />
                </Td>
                <Td className="text-[var(--color-text)]">{post.title}</Td>
                <Td>{post.status}</Td>
                <Td>{post.publishDate ?? "Draft"}</Td>
                <Td>
                  <div className="flex gap-2">
                    <Button type="button" variant="secondary" onClick={() => setSelectedPost(post)}>
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => setDeleteTarget(post)}
                      disabled={deleteMutation.isPending}
                    >
                      Delete
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section className="space-y-4 border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold">{selectedPost ? "Edit Post" : "Add Post"}</h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Draft first, publish when ready.
            </p>
          </div>
          {selectedPost ? (
            <Button type="button" variant="ghost" onClick={() => setSelectedPost(null)}>
              Cancel
            </Button>
          ) : null}
        </div>
        <form className="space-y-4" onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}>
          <Input id="blog-title" label="Title" requiredField {...form.register("title")} error={form.formState.errors.title?.message} />
          <Textarea id="blog-excerpt" label="Excerpt" rows={3} {...form.register("excerpt")} error={form.formState.errors.excerpt?.message} />
          <Input id="blog-image" label="Featured Image URL" placeholder="https://..." {...form.register("featuredImage")} error={form.formState.errors.featuredImage?.message} />
          <Textarea id="blog-content" label="Content" requiredField rows={8} {...form.register("content")} error={form.formState.errors.content?.message} />
          <Select id="blog-content-format" label="Content Format" requiredField {...form.register("contentFormat")} error={form.formState.errors.contentFormat?.message}>
            <option value="markdown">Markdown</option>
            <option value="html">HTML</option>
            <option value="code">Code Snippet</option>
          </Select>
          <Input id="blog-tags" label="Tags" requiredField placeholder="AI, Next.js, Data Science" {...form.register("tagsText")} error={form.formState.errors.tagsText?.message} />
          <Input id="blog-category" label="Category" {...form.register("category")} error={form.formState.errors.category?.message} />
          <Select id="blog-status" label="Status" requiredField {...form.register("status")} error={form.formState.errors.status?.message}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </Select>
          <Input id="blog-publish-date" label="Publish Date" type="date" {...form.register("publishDate")} error={form.formState.errors.publishDate?.message} />
          <Input id="blog-seo" label="Meta Description" placeholder="Short search engine summary" {...form.register("seoDescription")} error={form.formState.errors.seoDescription?.message} />
          <Input id="blog-slug" label="Slug" requiredField {...form.register("slug")} error={form.formState.errors.slug?.message} />

          <div className="flex gap-3 pt-2">
            <Button type="submit" isLoading={saveMutation.isPending} disabled={!form.formState.isDirty && !selectedPost}>
              Save Post
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setSelectedPost(null);
                form.reset(emptyValues);
              }}
            >
              Clear
            </Button>
          </div>
        </form>
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this blog post?"
        description="This cannot be undone. The post will be removed from the public blog and admin list."
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMutation.mutate(deleteTarget.id, {
              onSuccess: () => setDeleteTarget(null),
            });
          }
        }}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        title="Delete selected blog posts?"
        description={`This will permanently delete ${selectedIds.length} post(s).`}
        confirmLabel="Delete Selected"
        danger
        onCancel={() => setBulkDeleteOpen(false)}
        onConfirm={() => {
          bulkDeleteMutation.mutate(selectedIds, {
            onSuccess: () => setBulkDeleteOpen(false),
          });
        }}
      />
    </div>
  );
}