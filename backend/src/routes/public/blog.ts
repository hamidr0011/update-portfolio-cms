import { Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { ApiError } from "../../lib/errors.js";
import { buildPagination, computeReadTime, getPagination } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { sendSuccess } from "../../lib/response.js";
import { blogPublicListQuerySchema, slugParamSchema } from "../../lib/schemas.js";
import { validate } from "../../middleware/validate.js";

const router = Router();

router.get(
  "/",
  validate(z.object({ query: blogPublicListQuerySchema, body: z.object({}).optional().default({}), params: z.object({}).optional().default({}) })),
  async (req, res) => {
    const { search, tag, category, sort, page, limit } = req.query as unknown as z.infer<
      typeof blogPublicListQuerySchema
    >;
    const pg = getPagination(page, limit);

    const where: Prisma.BlogPostWhereInput = {
      status: "published",
      ...(search ? { title: { contains: search, mode: "insensitive" } } : {}),
      ...(tag ? { tags: { has: tag } } : {}),
      ...(category ? { category: { equals: category, mode: "insensitive" } } : {}),
    };

    const [total, posts] = await Promise.all([
      prisma.blogPost.count({ where }),
      prisma.blogPost.findMany({
        where,
        orderBy: sort === "oldest" ? [{ publishedAt: "asc" }] : [{ publishedAt: "desc" }],
        skip: pg.skip,
        take: pg.limit,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          featuredImageUrl: true,
          tags: true,
          category: true,
          publishedAt: true,
          content: true,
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
        category: post.category,
        published_at: post.publishedAt,
        read_time: computeReadTime(post.content),
      })),
      undefined,
      { pagination: buildPagination(total, pg.page, pg.limit) },
    );
  },
);

router.get(
  "/related/:slug",
  validate(z.object({ params: slugParamSchema, query: z.object({}).optional().default({}), body: z.object({}).optional().default({}) })),
  async (req, res) => {
    const { slug } = req.params as z.infer<typeof slugParamSchema>;

    const current = await prisma.blogPost.findFirst({
      where: { slug, status: "published" },
      select: { id: true, tags: true, category: true },
    });

    if (!current) {
      throw new ApiError(404, "NOT_FOUND", "Article not found");
    }

    const orConditions: Prisma.BlogPostWhereInput[] = [{ tags: { hasSome: current.tags } }];
    if (current.category) {
      orConditions.push({ category: current.category });
    }

    const related = await prisma.blogPost.findMany({
      where: {
        id: { not: current.id },
        status: "published",
        OR: orConditions,
      },
      orderBy: [{ publishedAt: "desc" }],
      take: 3,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        featuredImageUrl: true,
        tags: true,
        publishedAt: true,
      },
    });

    sendSuccess(
      res,
      200,
      related.map((post) => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        featured_image_url: post.featuredImageUrl,
        tags: post.tags,
        published_at: post.publishedAt,
      })),
    );
  },
);

router.get(
  "/:slug",
  validate(z.object({ params: slugParamSchema, query: z.object({}).optional().default({}), body: z.object({}).optional().default({}) })),
  async (req, res) => {
    const { slug } = req.params as z.infer<typeof slugParamSchema>;

    const post = await prisma.blogPost.findFirst({
      where: { slug, status: "published" },
    });

    if (!post) {
      throw new ApiError(404, "NOT_FOUND", "Article not found");
    }

    await prisma.blogPost.update({
      where: { id: post.id },
      data: { viewCount: { increment: 1 } },
    });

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
      published_at: post.publishedAt,
      created_at: post.createdAt,
      read_time: computeReadTime(post.content),
    });
  },
);

export default router;
