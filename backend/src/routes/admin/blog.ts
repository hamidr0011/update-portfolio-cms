import { AuditAction, Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { logAudit } from "../../lib/audit.js";
import { ApiError } from "../../lib/errors.js";
import { buildPagination, getPagination } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { sendSuccess } from "../../lib/response.js";
import { adminListQuerySchema, blogCreateSchema, blogUpdateSchema, idParamSchema } from "../../lib/schemas.js";
import { generateUniqueSlug } from "../../lib/slug.js";
import { requireAuth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";

const router = Router();

router.use(requireAuth);

router.post(
  "/",
  validate(z.object({ body: blogCreateSchema, query: z.object({}).optional().default({}), params: z.object({}).optional().default({}) })),
  async (req, res) => {
    const adminId = req.admin?.sub as string;
    const input = req.body as z.infer<typeof blogCreateSchema>;
    const slug = await generateUniqueSlug("blogPost", input.title);

    const post = await prisma.blogPost.create({
      data: {
        title: input.title,
        slug,
        excerpt: input.excerpt,
        content: input.content,
        featuredImageUrl: input.featured_image_url,
        tags: input.tags,
        category: input.category,
        metaDescription: input.meta_description,
        status: input.status,
        authorId: adminId,
        publishedAt: input.status === "published" ? new Date() : null,
      },
    });

    await logAudit({
      adminId,
      action: AuditAction.CREATE,
      entityType: "BLOG_POST",
      entityId: post.id,
      changes: { after: post },
      req,
    });

    sendSuccess(
      res,
      201,
      {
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
        created_at: post.createdAt,
        updated_at: post.updatedAt,
        published_at: post.publishedAt,
        view_count: post.viewCount,
      },
      "Blog post created successfully",
    );
  },
);

router.get(
  "/",
  validate(z.object({ query: adminListQuerySchema, body: z.object({}).optional().default({}), params: z.object({}).optional().default({}) })),
  async (req, res) => {
    const { search, status, sort, page, limit } = req.query as unknown as z.infer<typeof adminListQuerySchema>;
    const pg = getPagination(page, limit);

    const where: Prisma.BlogPostWhereInput = {
      ...(status ? { status } : {}),
      ...(search ? { title: { contains: search, mode: "insensitive" } } : {}),
    };

    const [total, posts] = await Promise.all([
      prisma.blogPost.count({ where }),
      prisma.blogPost.findMany({
        where,
        orderBy: sort === "oldest" ? [{ createdAt: "asc" }] : [{ publishedAt: "desc" }, { createdAt: "desc" }],
        skip: pg.skip,
        take: pg.limit,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          featuredImageUrl: true,
          tags: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          publishedAt: true,
          viewCount: true,
        },
      }),
    ]);

    sendSuccess(
      res,
      200,
      posts.map((post) => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        featured_image_url: post.featuredImageUrl,
        tags: post.tags,
        status: post.status,
        created_at: post.createdAt,
        updated_at: post.updatedAt,
        published_at: post.publishedAt,
        view_count: post.viewCount,
      })),
      undefined,
      { pagination: buildPagination(total, pg.page, pg.limit) },
    );
  },
);

router.get(
  "/:id",
  validate(z.object({ params: idParamSchema, query: z.object({}).optional().default({}), body: z.object({}).optional().default({}) })),
  async (req, res) => {
    const { id } = req.params as z.infer<typeof idParamSchema>;
    const post = await prisma.blogPost.findUnique({ where: { id } });

    if (!post) {
      throw new ApiError(404, "NOT_FOUND", "Blog post not found");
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
      created_at: post.createdAt,
      updated_at: post.updatedAt,
      published_at: post.publishedAt,
      view_count: post.viewCount,
    });
  },
);

router.put(
  "/:id",
  validate(z.object({ params: idParamSchema, body: blogUpdateSchema, query: z.object({}).optional().default({}) })),
  async (req, res) => {
    const adminId = req.admin?.sub as string;
    const { id } = req.params as z.infer<typeof idParamSchema>;
    const input = req.body as z.infer<typeof blogUpdateSchema>;

    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "Blog post not found");
    }

    let slug = existing.slug;
    if (input.title && input.title !== existing.title) {
      slug = await generateUniqueSlug("blogPost", input.title, existing.id);
    }

    const nextStatus = input.status ?? existing.status;
    const publishedAt = existing.publishedAt ?? (nextStatus === "published" ? new Date() : null);

    const updated = await prisma.blogPost.update({
      where: { id },
      data: {
        title: input.title,
        slug,
        excerpt: input.excerpt,
        content: input.content,
        featuredImageUrl: input.featured_image_url,
        tags: input.tags,
        category: input.category,
        metaDescription: input.meta_description,
        status: input.status,
        publishedAt,
      },
    });

    await logAudit({
      adminId,
      action: AuditAction.UPDATE,
      entityType: "BLOG_POST",
      entityId: id,
      changes: { before: existing, after: updated },
      req,
    });

    sendSuccess(
      res,
      200,
      {
        id: updated.id,
        title: updated.title,
        slug: updated.slug,
        excerpt: updated.excerpt,
        content: updated.content,
        featured_image_url: updated.featuredImageUrl,
        tags: updated.tags,
        category: updated.category,
        meta_description: updated.metaDescription,
        status: updated.status,
        created_at: updated.createdAt,
        updated_at: updated.updatedAt,
        published_at: updated.publishedAt,
        view_count: updated.viewCount,
      },
      "Blog post updated successfully",
    );
  },
);

router.delete(
  "/:id",
  validate(z.object({ params: idParamSchema, query: z.object({}).optional().default({}), body: z.object({}).optional().default({}) })),
  async (req, res) => {
    const adminId = req.admin?.sub as string;
    const { id } = req.params as z.infer<typeof idParamSchema>;

    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "Blog post not found");
    }

    await prisma.blogPost.delete({ where: { id } });

    await logAudit({
      adminId,
      action: AuditAction.DELETE,
      entityType: "BLOG_POST",
      entityId: id,
      changes: { before: existing },
      req,
    });

    res.status(204).send();
  },
);

export default router;
