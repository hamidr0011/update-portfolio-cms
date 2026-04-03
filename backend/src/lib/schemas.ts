import { z } from "zod";

const toOptionalTrimmedString = (max: number, mustBeUrl = false) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined))
    .refine((value) => !value || !mustBeUrl || /^https?:\/\//i.test(value), {
      message: "Must be a valid URL starting with http:// or https://",
    });

export const paginationQuerySchema = z.object({
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const projectPublicListQuerySchema = paginationQuerySchema.extend({
  technology: z.string().trim().optional(),
  sort: z.enum(["recent", "alphabetical"]).default("recent"),
});

export const blogPublicListQuerySchema = paginationQuerySchema.extend({
  tag: z.string().trim().optional(),
  category: z.string().trim().optional(),
  sort: z.enum(["recent", "oldest"]).default("recent"),
});

export const adminListQuerySchema = paginationQuerySchema.extend({
  status: z.enum(["draft", "published"]).optional(),
  sort: z.enum(["recent", "alphabetical", "oldest"]).default("recent"),
});

const statusSchema = z.enum(["draft", "published"]).default("draft");

export const projectCreateSchema = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(500),
  full_details: z.string().optional(),
  technologies: z.array(z.string().trim().min(1).max(30)).min(1).max(15),
  featured_image_url: toOptionalTrimmedString(2000, true),
  project_link: toOptionalTrimmedString(2000, true),
  live_demo_link: toOptionalTrimmedString(2000, true),
  github_link: toOptionalTrimmedString(2000, true).refine((value) => !value || value.includes("github.com"), {
    message: "GitHub URL must contain github.com",
  }),
  status: statusSchema,
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const blogCreateSchema = z.object({
  title: z.string().trim().min(1).max(120),
  excerpt: z.string().trim().max(200).optional(),
  content: z.string().min(1),
  featured_image_url: toOptionalTrimmedString(2000, true),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).default([]),
  category: z.string().trim().max(50).optional(),
  meta_description: z.string().trim().max(160).optional(),
  status: statusSchema,
});

export const blogUpdateSchema = blogCreateSchema.partial();

export const contactCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email().max(255),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10).max(2000),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1),
    new_password: z
      .string()
      .min(8)
      .regex(/[A-Z]/, "Password must include at least one uppercase letter")
      .regex(/[0-9]/, "Password must include at least one number")
      .regex(/[^a-zA-Z0-9]/, "Password must include at least one special character"),
    confirm_password: z.string().min(1),
  })
  .refine((input) => input.new_password === input.confirm_password, {
    message: "Passwords must match",
    path: ["confirm_password"],
  })
  .refine((input) => input.new_password !== input.current_password, {
    message: "New password must be different",
    path: ["new_password"],
  });

export const homepageUpdateSchema = z.object({
  description: z.string().optional(),
});

export const idParamSchema = z.object({
  id: z.string().uuid(),
});

export const slugParamSchema = z.object({
  slug: z.string().trim().min(1),
});
