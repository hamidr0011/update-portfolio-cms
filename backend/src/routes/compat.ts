import { Router } from "express";
import type { Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { sendSuccess } from "../lib/response.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function markDeprecated(res: Response, canonicalPath: string): void {
  res.setHeader("Deprecation", "true");
  res.setHeader("Sunset", "Wed, 31 Dec 2026 23:59:59 GMT");
  res.setHeader("Link", `<${canonicalPath}>; rel=\"successor-version\"`);
}

router.get("/site-settings", async (_req, res) => {
  markDeprecated(res, "/api/homepage");
  const homepage = await prisma.homepageSettings.findUnique({ where: { singletonKey: 1 } });
  sendSuccess(res, 200, {
    description: homepage?.description ?? "",
    updated_at: homepage?.updatedAt ?? null,
  });
});

router.put("/site-settings", requireAuth, async (req, res) => {
  markDeprecated(res, "/api/admin/homepage");
  const adminId = req.admin?.sub as string;
  const body = req.body as { description?: string; aboutText?: string };

  const record = await prisma.homepageSettings.upsert({
    where: { singletonKey: 1 },
    create: {
      singletonKey: 1,
      description: body.aboutText ?? body.description ?? "",
      updatedById: adminId,
    },
    update: {
      description: body.aboutText ?? body.description ?? "",
      updatedById: adminId,
    },
  });

  sendSuccess(res, 200, {
    description: record.description ?? "",
    updated_at: record.updatedAt,
  });
});

router.get("/admin/stats", requireAuth, async (_req, res) => {
  markDeprecated(res, "/api/admin/dashboard");
  const [totalProjects, totalBlogPosts, totalContacts] = await Promise.all([
    prisma.project.count(),
    prisma.blogPost.count(),
    prisma.contact.count(),
  ]);

  sendSuccess(res, 200, {
    totalProjects,
    totalBlogPosts,
    totalContacts,
  });
});

router.get("/admin/activity", requireAuth, async (_req, res) => {
  markDeprecated(res, "/api/admin/dashboard");
  const [projects, posts] = await Promise.all([
    prisma.project.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: { id: true, title: true, status: true, updatedAt: true },
    }),
    prisma.blogPost.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: { id: true, title: true, status: true, updatedAt: true },
    }),
  ]);

  const items = [
    ...projects.map((project) => ({
      id: project.id,
      type: "project" as const,
      title: project.title,
      action: project.status,
      at: project.updatedAt,
    })),
    ...posts.map((post) => ({
      id: post.id,
      type: "blog" as const,
      title: post.title,
      action: post.status,
      at: post.updatedAt,
    })),
  ].sort((a, b) => +new Date(b.at) - +new Date(a.at));

  sendSuccess(res, 200, items.slice(0, 10));
});

router.get("/admin/contacts", requireAuth, async (_req, res) => {
  markDeprecated(res, "/api/admin/contacts (planned canonical)");
  const contacts = await prisma.contact.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      subject: true,
      message: true,
      createdAt: true,
    },
  });

  sendSuccess(
    res,
    200,
    contacts.map((contact) => ({
      id: contact.id,
      name: contact.name,
      email: contact.email,
      subject: contact.subject,
      message: contact.message,
      created_at: contact.createdAt,
    })),
  );
});

router.get("/blog-posts/slug/:slug", async (req, res, next) => {
  markDeprecated(res, "/api/blog-posts/:slug");
  const params = z.object({ slug: z.string().trim().min(1) }).safeParse(req.params);
  if (!params.success) {
    next();
    return;
  }

  const post = await prisma.blogPost.findFirst({
    where: { slug: params.data.slug, status: "published" },
  });

  if (!post) {
    next();
    return;
  }

  sendSuccess(res, 200, {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    featured_image_url: post.featuredImageUrl,
    tags: post.tags,
    category: post.category,
    meta_description: post.metaDescription,
    status: post.status,
    published_at: post.publishedAt,
    created_at: post.createdAt,
    updated_at: post.updatedAt,
  });
});

export default router;
