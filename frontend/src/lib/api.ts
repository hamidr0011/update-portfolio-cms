import axios from "axios";
import type { AxiosResponse } from "axios";
import {
  AdminActivityItem,
  BlogPost,
  ContactMessage,
  DashboardStats,
  PaginatedResponse,
  Project,
  SiteSettings,
} from "@/types";
import { mockBlogPosts, mockContactMessages, mockProjects, mockSettings } from "@/lib/mock-data";

const localContactMessages: ContactMessage[] = [...mockContactMessages];

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
  timeout: 10_000,
});

api.interceptors.request.use((config) => {
  if (typeof document !== "undefined") {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("admin_token="))
      ?.split("=")[1];

    if (token) {
      config.headers.Authorization = `Bearer ${decodeURIComponent(token)}`;
    }
  }

  return config;
});

type ApiEnvelope<T> = {
  status: "success" | "error";
  data: T;
  message?: string;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
};

const legacyWarnings = new Set<string>();

function warnLegacy(message: string): void {
  if (legacyWarnings.has(message)) {
    return;
  }
  legacyWarnings.add(message);
  // Keep warning once per key to avoid console noise while transition is active.
  console.warn(`[API compatibility] ${message}`);
}

function unwrapData<T>(response: AxiosResponse<T | ApiEnvelope<T>>): T {
  const payload = response.data as T | ApiEnvelope<T>;
  if (payload && typeof payload === "object" && "status" in payload && "data" in payload) {
    return (payload as ApiEnvelope<T>).data;
  }
  return payload as T;
}

function mapProject(project: Record<string, unknown>): Project {
  return {
    id: String(project.id ?? ""),
    title: String(project.title ?? ""),
    description: String(project.description ?? ""),
    content: String(project.full_details ?? project.content ?? project.description ?? ""),
    technologies: Array.isArray(project.technologies) ? (project.technologies as string[]) : [],
    featuredImage: (project.featured_image_url as string | undefined) ?? (project.featuredImage as string | undefined),
    projectUrl:
      (project.project_link as string | undefined) ??
      (project.projectUrl as string | undefined) ??
      (project.live_demo_link as string | undefined),
    status: (project.status as "draft" | "published") ?? "draft",
    createdAt: String(project.created_at ?? project.createdAt ?? new Date().toISOString()),
    updatedAt: String(project.updated_at ?? project.updatedAt ?? new Date().toISOString()),
  };
}

function mapBlogPost(post: Record<string, unknown>): BlogPost {
  const readTimeRaw = post.read_time;
  const readTimeMinutes =
    typeof readTimeRaw === "string" && readTimeRaw.includes("min")
      ? Number.parseInt(readTimeRaw.split(" ")[0] ?? "0", 10)
      : ((post.readTimeMinutes as number | undefined) ?? undefined);

  return {
    id: String(post.id ?? ""),
    title: String(post.title ?? ""),
    excerpt: (post.excerpt as string | undefined) ?? undefined,
    content: String(post.content ?? ""),
    contentFormat: "markdown",
    tags: Array.isArray(post.tags) ? (post.tags as string[]) : [],
    category: (post.category as string | undefined) ?? undefined,
    featuredImage: (post.featured_image_url as string | undefined) ?? (post.featuredImage as string | undefined),
    status: (post.status as "draft" | "published") ?? "draft",
    author: String(post.author ?? "Admin"),
    publishDate: (post.published_at as string | undefined) ?? (post.publishDate as string | undefined),
    slug: String(post.slug ?? ""),
    readTimeMinutes,
    seoDescription: (post.meta_description as string | undefined) ?? (post.seoDescription as string | undefined),
    createdAt: String(post.created_at ?? post.createdAt ?? new Date().toISOString()),
    updatedAt: String(post.updated_at ?? post.updatedAt ?? new Date().toISOString()),
  };
}

function toProjectPayload(payload: Partial<Project>): Record<string, unknown> {
  return {
    title: payload.title,
    description: payload.description,
    full_details: payload.content,
    technologies: payload.technologies,
    featured_image_url: payload.featuredImage,
    project_link: payload.projectUrl,
    status: payload.status,
  };
}

function toBlogPayload(payload: Partial<BlogPost>): Record<string, unknown> {
  return {
    title: payload.title,
    excerpt: payload.excerpt,
    content: payload.content,
    featured_image_url: payload.featuredImage,
    tags: payload.tags,
    category: payload.category,
    meta_description: payload.seoDescription,
    status: payload.status,
  };
}

async function withFallback<T>(request: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await request();
  } catch {
    return fallback;
  }
}

export async function getProjects(): Promise<Project[]> {
  return withFallback(async () => {
    const response = await api.get<ApiEnvelope<Record<string, unknown>[]>>("/api/projects");
    return unwrapData(response).map((project) => mapProject(project));
  }, mockProjects);
}

export async function getProjectById(id: string): Promise<Project | null> {
  return withFallback(async () => {
    try {
      const adminResponse = await api.get<ApiEnvelope<Record<string, unknown>>>(`/api/admin/projects/${id}`);
      return mapProject(unwrapData(adminResponse));
    } catch {
      warnLegacy("Falling back to legacy public project detail path /api/projects/:slug-or-id");
      const response = await api.get<ApiEnvelope<Record<string, unknown>>>(`/api/projects/${id}`);
      return mapProject(unwrapData(response));
    }
  }, mockProjects.find((project) => project.id === id) ?? null);
}

export async function createProject(payload: Partial<Project>): Promise<Project> {
  const response = await api.post<ApiEnvelope<Record<string, unknown>>>("/api/admin/projects", toProjectPayload(payload));
  return mapProject(unwrapData(response));
}

export async function updateProject(id: string, payload: Partial<Project>): Promise<Project> {
  const response = await api.put<ApiEnvelope<Record<string, unknown>>>(
    `/api/admin/projects/${id}`,
    toProjectPayload(payload),
  );
  return mapProject(unwrapData(response));
}

export async function deleteProject(id: string): Promise<void> {
  await api.delete(`/api/admin/projects/${id}`);
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  return withFallback(async () => {
    const response = await api.get<ApiEnvelope<Record<string, unknown>[]>>("/api/blog-posts");
    return unwrapData(response).map((post) => mapBlogPost(post));
  }, mockBlogPosts);
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  return withFallback(async () => {
    try {
      const response = await api.get<ApiEnvelope<Record<string, unknown>>>(`/api/blog-posts/${slug}`);
      return mapBlogPost(unwrapData(response));
    } catch {
      warnLegacy("Falling back to legacy blog detail path /api/blog-posts/slug/:slug");
      const response = await api.get<ApiEnvelope<Record<string, unknown>>>(`/api/blog-posts/slug/${slug}`);
      return mapBlogPost(unwrapData(response));
    }
  }, mockBlogPosts.find((post) => post.slug === slug) ?? null);
}

export async function createBlogPost(payload: Partial<BlogPost>): Promise<BlogPost> {
  const response = await api.post<ApiEnvelope<Record<string, unknown>>>(
    "/api/admin/blog-posts",
    toBlogPayload(payload),
  );
  return mapBlogPost(unwrapData(response));
}

export async function updateBlogPost(id: string, payload: Partial<BlogPost>): Promise<BlogPost> {
  const response = await api.put<ApiEnvelope<Record<string, unknown>>>(
    `/api/admin/blog-posts/${id}`,
    toBlogPayload(payload),
  );
  return mapBlogPost(unwrapData(response));
}

export async function deleteBlogPost(id: string): Promise<void> {
  await api.delete(`/api/admin/blog-posts/${id}`);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return withFallback(async () => {
    let response: AxiosResponse<ApiEnvelope<Record<string, unknown>>>;
    try {
      response = await api.get<ApiEnvelope<Record<string, unknown>>>("/api/homepage");
    } catch {
      warnLegacy("Falling back to legacy site settings path /api/site-settings");
      response = await api.get<ApiEnvelope<Record<string, unknown>>>("/api/site-settings");
    }
    const homepage = unwrapData(response);
    return {
      ...mockSettings,
      aboutText: String(homepage.description ?? mockSettings.aboutText),
    };
  }, mockSettings);
}

export async function updateSiteSettings(payload: Partial<SiteSettings>): Promise<SiteSettings> {
  let response: AxiosResponse<ApiEnvelope<Record<string, unknown>>>;
  try {
    response = await api.put<ApiEnvelope<Record<string, unknown>>>("/api/admin/homepage", {
      description: payload.aboutText ?? "",
    });
  } catch {
    warnLegacy("Falling back to legacy site settings update path /api/site-settings");
    response = await api.put<ApiEnvelope<Record<string, unknown>>>("/api/site-settings", {
      aboutText: payload.aboutText ?? "",
    });
  }
  const homepage = unwrapData(response);
  return {
    ...mockSettings,
    ...payload,
    aboutText: String(homepage.description ?? payload.aboutText ?? mockSettings.aboutText),
  };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  return withFallback(async () => {
    let data: Record<string, unknown>;
    try {
      const response = await api.get<ApiEnvelope<Record<string, unknown>>>("/api/admin/dashboard");
      data = unwrapData(response);
    } catch {
      warnLegacy("Falling back to legacy stats path /api/admin/stats");
      const response = await api.get<ApiEnvelope<Record<string, unknown>>>("/api/admin/stats");
      data = unwrapData(response);
    }
    const stats = (data.stats as Record<string, unknown> | undefined) ?? data;
    return {
      totalProjects: Number(stats.total_projects ?? 0),
      totalBlogPosts: Number(stats.total_blog_posts ?? 0),
      totalContacts: Number(stats.total_contacts ?? 0),
    };
  }, {
    totalProjects: mockProjects.length,
    totalBlogPosts: mockBlogPosts.length,
    totalContacts: localContactMessages.length,
  });
}

export async function getRecentActivity(): Promise<AdminActivityItem[]> {
  return withFallback(async () => {
    const response = await api.get<ApiEnvelope<AdminActivityItem[]>>("/api/admin/activity");
    return unwrapData(response);
  }, [
    {
      id: "a1",
      type: "project",
      title: "Portfolio Analytics Dashboard",
      action: "published",
      at: new Date().toISOString(),
    },
    {
      id: "a2",
      type: "blog",
      title: "Designing ML Systems for Reliability",
      action: "updated",
      at: new Date().toISOString(),
    },
  ]);
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  return withFallback(async () => {
    const response = await api.get<ApiEnvelope<Record<string, unknown>[]>>("/api/admin/contacts");
    const data = unwrapData(response);
    return data.map((message) => ({
      id: String(message.id ?? ""),
      name: String(message.name ?? ""),
      email: String(message.email ?? ""),
      subject: (message.subject as string | undefined) ?? undefined,
      message: String(message.message ?? ""),
      createdAt: String(message.created_at ?? new Date().toISOString()),
    }));
  }, [...localContactMessages].sort((a, b) => +new Date(b.createdAt ?? 0) - +new Date(a.createdAt ?? 0)));
}

export async function sendContactMessage(payload: ContactMessage): Promise<void> {
  try {
    await api.post("/api/contact", payload);
  } catch {
    localContactMessages.unshift({
      ...payload,
      id: payload.id ?? `msg-${Date.now()}`,
      createdAt: payload.createdAt ?? new Date().toISOString(),
    });
  }
}

export async function loginAdmin(payload: {
  usernameOrEmail: string;
  password: string;
}): Promise<{ token: string; name: string }> {
  return withFallback(async () => {
    let response: AxiosResponse<ApiEnvelope<Record<string, unknown>>>;
    try {
      response = await api.post<ApiEnvelope<Record<string, unknown>>>("/api/auth/login", {
        email: payload.usernameOrEmail,
        password: payload.password,
      });
    } catch {
      warnLegacy("Falling back to legacy login path /api/admin/login");
      response = await api.post<ApiEnvelope<Record<string, unknown>>>("/api/admin/login", {
        email: payload.usernameOrEmail,
        password: payload.password,
      });
    }
    const data = unwrapData(response);
    return {
      token: String(data.token ?? ""),
      name: String(data.name ?? "Admin"),
    };
  }, {
    token: "dev-token",
    name: "Admin",
  });
}

export async function updatePassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  try {
    await api.post("/api/auth/change-password", {
      current_password: payload.currentPassword,
      new_password: payload.newPassword,
      confirm_password: payload.newPassword,
    });
  } catch {
    warnLegacy("Falling back to legacy password change path /api/admin/change-password");
    await api.post("/api/admin/change-password", {
      current_password: payload.currentPassword,
      new_password: payload.newPassword,
      confirm_password: payload.newPassword,
    });
  }
}

export async function getPaginatedBlogPosts(page: number): Promise<PaginatedResponse<BlogPost>> {
  return withFallback(async () => {
    const response = await api.get<ApiEnvelope<Record<string, unknown>[]>>("/api/blog-posts", {
      params: { page, limit: 6 },
    });
    const envelope = response.data as ApiEnvelope<Record<string, unknown>[]>;
    const items = unwrapData(response).map((post) => mapBlogPost(post));
    return {
      items,
      total: envelope.pagination?.total ?? items.length,
      page: envelope.pagination?.page ?? page,
      pageSize: envelope.pagination?.limit ?? 6,
    };
  }, {
    items: mockBlogPosts,
    total: mockBlogPosts.length,
    page: 1,
    pageSize: 6,
  });
}
