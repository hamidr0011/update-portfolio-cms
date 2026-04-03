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
import { createProject, deleteProject, getProjects, updateProject } from "@/lib/api";
import { slugify } from "@/lib/utils";
import { Project } from "@/types";

const projectEditorSchema = z.object({
  title: z.string().min(3, "Project title is required.").max(100),
  description: z.string().min(10, "Add a short project summary.").max(500),
  content: z.string().min(10, "Add longer project details."),
  technologiesText: z.string().min(2, "Add at least one technology."),
  featuredImage: z.string().optional(),
  projectUrl: z.string().optional(),
  status: z.enum(["draft", "published"]),
});

type ProjectEditorFormValues = z.infer<typeof projectEditorSchema>;

const emptyValues: ProjectEditorFormValues = {
  title: "",
  description: "",
  content: "",
  technologiesText: "",
  featuredImage: "",
  projectUrl: "",
  status: "draft",
};

export default function AdminProjectsPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [search, setSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const { data } = useQuery({
    queryKey: ["admin-projects"],
    queryFn: getProjects,
  });

  const form = useForm<ProjectEditorFormValues>({
    resolver: zodResolver(projectEditorSchema),
    mode: "onBlur",
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (!selectedProject) {
      form.reset(emptyValues);
      return;
    }

    form.reset({
      title: selectedProject.title,
      description: selectedProject.description,
      content: selectedProject.content,
      technologiesText: selectedProject.technologies.join(", "),
      featuredImage: selectedProject.featuredImage ?? "",
      projectUrl: selectedProject.projectUrl ?? "",
      status: selectedProject.status,
    });
  }, [form, selectedProject]);

  const filteredProjects = useMemo(() => {
    return (data ?? []).filter((project) => {
      const haystack = `${project.title} ${project.description} ${project.technologies.join(" ")}`.toLowerCase();
      return haystack.includes(search.toLowerCase());
    });
  }, [data, search]);

  const saveMutation = useMutation({
    mutationFn: async (values: ProjectEditorFormValues) => {
      const technologies = values.technologiesText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const payload = {
        title: values.title,
        description: values.description,
        content: values.content,
        technologies,
        featuredImage: values.featuredImage || undefined,
        projectUrl: values.projectUrl || undefined,
        status: values.status,
      };

      if (selectedProject) {
        return updateProject(selectedProject.id, payload);
      }

      return createProject({
        ...payload,
        id: slugify(values.title),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      pushToast({
        kind: "success",
        title: selectedProject ? "Project updated successfully" : "Project added successfully",
      });
      setSelectedProject(null);
      form.reset(emptyValues);
    },
    onError: () => {
      pushToast({
        kind: "error",
        title: "Could not save project",
        description: "Please check the form and try again.",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (projectId: string) => deleteProject(projectId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      pushToast({ kind: "success", title: "Project deleted" });
      setSelectedIds((current) => current.filter((id) => id !== selectedProject?.id));
    },
    onError: () => {
      pushToast({
        kind: "error",
        title: "Could not delete project",
        description: "Try again after checking your connection.",
      });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (projectIds: string[]) => Promise.all(projectIds.map((projectId) => deleteProject(projectId))),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      pushToast({ kind: "success", title: "Selected projects deleted" });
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
          <h1 className="text-3xl font-semibold">Projects</h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Add, edit, publish, and delete portfolio projects.
          </p>
        </div>

        <Input
          id="project-admin-search"
          label="Search projects"
          placeholder="Search by title, description, or tech stack"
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
              <Th>Tech</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filteredProjects.map((project) => (
              <tr key={project.id}>
                <Td>
                  <input
                    type="checkbox"
                    aria-label={`Select project ${project.title}`}
                    title={`Select project ${project.title}`}
                    checked={selectedIds.includes(project.id)}
                    onChange={(event) => {
                      setSelectedIds((current) =>
                        event.target.checked
                          ? [...current, project.id]
                          : current.filter((item) => item !== project.id),
                      );
                    }}
                  />
                </Td>
                <Td className="text-[var(--color-text)]">{project.title}</Td>
                <Td>{project.status}</Td>
                <Td>{project.technologies.join(", ")}</Td>
                <Td>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setSelectedProject(project)}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => setDeleteTarget(project)}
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
            <h2 className="text-2xl font-semibold">
              {selectedProject ? "Edit Project" : "Add Project"}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              {selectedProject ? "Update the selected project." : "Create a new public project entry."}
            </p>
          </div>
          {selectedProject ? (
            <Button type="button" variant="ghost" onClick={() => setSelectedProject(null)}>
              Cancel
            </Button>
          ) : null}
        </div>
        <form className="space-y-4" onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}>
          <Input id="project-title" label="Project Title" requiredField {...form.register("title")} error={form.formState.errors.title?.message} />
          <Textarea id="project-description" label="Description" requiredField rows={3} {...form.register("description")} error={form.formState.errors.description?.message} />
          <Textarea id="project-content" label="Full Details" requiredField rows={6} {...form.register("content")} error={form.formState.errors.content?.message} />
          <Input id="project-technologies" label="Technologies" requiredField placeholder="React, TypeScript, PostgreSQL" {...form.register("technologiesText")} error={form.formState.errors.technologiesText?.message} />
          <Input id="project-image" label="Featured Image URL" placeholder="https://..." {...form.register("featuredImage")} error={form.formState.errors.featuredImage?.message} />
          <Input id="project-link" label="Project Link" placeholder="https://..." {...form.register("projectUrl")} error={form.formState.errors.projectUrl?.message} />
          <Select id="project-status" label="Status" requiredField {...form.register("status")} error={form.formState.errors.status?.message}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </Select>

          <div className="flex gap-3 pt-2">
            <Button type="submit" isLoading={saveMutation.isPending} disabled={!form.formState.isDirty && !selectedProject}>
              Save Project
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setSelectedProject(null);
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
        title="Delete this project?"
        description="This cannot be undone. The project will be removed from the public site and admin list."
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
        title="Delete selected projects?"
        description={`This will permanently delete ${selectedIds.length} project(s).`}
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