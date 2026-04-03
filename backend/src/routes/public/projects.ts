import { Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { ApiError } from "../../lib/errors.js";
import { buildPagination, getPagination } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { sendSuccess } from "../../lib/response.js";
import { projectPublicListQuerySchema, slugParamSchema } from "../../lib/schemas.js";
import { validate } from "../../middleware/validate.js";

const router = Router();

router.get(
  "/",
  validate(z.object({ query: projectPublicListQuerySchema, body: z.object({}).optional().default({}), params: z.object({}).optional().default({}) })),
  async (req, res) => {
    const { search, technology, sort, page, limit } = req.query as unknown as z.infer<
      typeof projectPublicListQuerySchema
    >;
    const pg = getPagination(page, limit);

    const where: Prisma.ProjectWhereInput = {
      status: "published",
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(technology ? { technologies: { has: technology } } : {}),
    };

    const [total, projects] = await Promise.all([
      prisma.project.count({ where }),
      prisma.project.findMany({
        where,
        orderBy:
          sort === "alphabetical"
            ? [{ title: "asc" }]
            : [{ publishedAt: "desc" }, { createdAt: "desc" }],
        skip: pg.skip,
        take: pg.limit,
        select: {
          id: true,
          title: true,
          slug: true,
          description: true,
          technologies: true,
          featuredImageUrl: true,
          projectLink: true,
          status: true,
          publishedAt: true,
          createdAt: true,
        },
      }),
    ]);

    sendSuccess(
      res,
      200,
      projects.map((project) => ({
        id: project.id,
        title: project.title,
        slug: project.slug,
        description: project.description,
        technologies: project.technologies,
        featured_image_url: project.featuredImageUrl,
        project_link: project.projectLink,
        status: project.status,
        published_at: project.publishedAt,
        created_at: project.createdAt,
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

    const current = await prisma.project.findFirst({
      where: { slug, status: "published" },
      select: { id: true, technologies: true },
    });

    if (!current) {
      throw new ApiError(404, "NOT_FOUND", "Project not found");
    }

    const related = await prisma.project.findMany({
      where: {
        id: { not: current.id },
        status: "published",
        technologies: { hasSome: current.technologies },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3,
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        technologies: true,
        featuredImageUrl: true,
        createdAt: true,
      },
    });

    sendSuccess(
      res,
      200,
      related.map((project) => ({
        id: project.id,
        title: project.title,
        slug: project.slug,
        description: project.description,
        technologies: project.technologies,
        featured_image_url: project.featuredImageUrl,
        created_at: project.createdAt,
      })),
    );
  },
);

router.get(
  "/:slug",
  validate(z.object({ params: slugParamSchema, query: z.object({}).optional().default({}), body: z.object({}).optional().default({}) })),
  async (req, res) => {
    const { slug } = req.params as z.infer<typeof slugParamSchema>;

    const project = await prisma.project.findFirst({
      where: { slug, status: "published" },
    });

    if (!project) {
      throw new ApiError(404, "NOT_FOUND", "Project not found");
    }

    sendSuccess(res, 200, {
      id: project.id,
      title: project.title,
      slug: project.slug,
      description: project.description,
      full_details: project.fullDetails,
      technologies: project.technologies,
      featured_image_url: project.featuredImageUrl,
      project_link: project.projectLink,
      live_demo_link: project.liveDemoLink,
      github_link: project.githubLink,
      status: project.status,
      published_at: project.publishedAt,
      created_at: project.createdAt,
    });
  },
);

export default router;
