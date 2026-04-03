import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(60),
  email: z.email("Please enter a valid email address."),
  subject: z.string().max(100).optional(),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters.")
    .max(1000, "Message must be 1000 characters or less."),
});

export const projectSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(500),
  content: z.string().min(10),
  technologies: z.array(z.string()).min(1, "Add at least one technology."),
  featuredImage: z.url("Please enter a valid image URL.").optional().or(z.literal("")),
  projectUrl: z.url("Please enter a valid project URL.").optional().or(z.literal("")),
  status: z.enum(["draft", "published"]),
});

export const blogSchema = z.object({
  title: z.string().min(3).max(120),
  excerpt: z.string().max(200).optional(),
  featuredImage: z.url("Please enter a valid image URL.").optional().or(z.literal("")),
  content: z.string().min(20, "Blog content must be at least 20 characters."),
  tags: z.array(z.string()).min(1, "Add at least one tag."),
  category: z.string().optional(),
  status: z.enum(["draft", "published"]),
  publishDate: z.string().optional(),
  seoDescription: z.string().max(160).optional(),
  slug: z.string().min(3),
});

export const loginSchema = z.object({
  usernameOrEmail: z.string().min(3, "Enter your username or email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(8),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[0-9]/, "Include at least one number.")
      .regex(/[^a-zA-Z0-9]/, "Include at least one special character."),
    confirmNewPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmNewPassword, {
    message: "Passwords do not match.",
    path: ["confirmNewPassword"],
  });

export const settingsSchema = z.object({
  siteName: z.string().min(2).max(80),
  siteDescription: z.string().min(10).max(180),
  heroHeadline: z.string().min(10).max(140),
  heroSubtitle: z.string().min(10).max(180),
  aboutText: z.string().min(20),
  contactPitch: z.string().min(10),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
export type ProjectFormValues = z.infer<typeof projectSchema>;
export type BlogFormValues = z.infer<typeof blogSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
export type PasswordFormValues = z.infer<typeof passwordSchema>;
export type SettingsFormValues = z.infer<typeof settingsSchema>;
