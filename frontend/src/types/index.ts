export type PublishStatus = "draft" | "published";

export interface Project {
  id: string;
  title: string;
  description: string;
  content: string;
  technologies: string[];
  featuredImage?: string;
  projectUrl?: string;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt?: string;
  content: string;
  contentFormat?: "markdown" | "html" | "code";
  tags: string[];
  category?: string;
  featuredImage?: string;
  status: PublishStatus;
  author: string;
  publishDate?: string;
  slug: string;
  readTimeMinutes?: number;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  createdAt?: string;
}

export interface SiteSettings {
  siteName: string;
  siteDescription: string;
  heroHeadline: string;
  heroSubtitle: string;
  aboutText: string;
  contactPitch: string;
  socials: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    email?: string;
  };
}

export interface DashboardStats {
  totalProjects: number;
  totalBlogPosts: number;
  totalContacts: number;
}

export interface AdminActivityItem {
  id: string;
  type: "project" | "blog";
  title: string;
  action: string;
  at: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
