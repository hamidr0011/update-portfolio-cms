import { AuditAction, Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { logAudit } from "../../lib/audit.js";
import { ApiError } from "../../lib/errors.js";
import { buildPagination, getPagination } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { sendSuccess } from "../../lib/response.js";
import { adminListQuerySchema, idParamSchema, projectCreateSchema, projectUpdateSchema } from "../../lib/schemas.js";
import { generateUniqueSlug } from "../../lib/slug.js";
import { requireAuth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";

const router = Router();

router.use(requireAuth);

router.post(
  "/",
  validate(z.object({ body: projectCreateSchema, query: z.object({}).optional().default({}), params: z.object({}).optional().default({}) })),
  async (req, res) => {
    const input = req.body as z.infer<typeof projectCreateSchema>;
    const adminId = req.admin?.sub as string;

    const slug = await generateUniqueSlug("project", input.title);

    const project = await prisma.project.create({
      data: {
        title: input.title,
        slug,
        description: input.description,
        fullDetails: input.full_details,
        technologies: input.technologies,
        featuredImageUrl: input.featured_image_url,
        projectLink: input.project_link,
        liveDemoLink: input.live_demo_link,
        githubLink: input.github_link,
        status: input.status,
        createdById: adminId,
        publishedAt: input.status === "published" ? new Date() : null,
      },
    });

    await logAudit({
      adminId,
      action: AuditAction.CREATE,
      entityType: "PROJECT",
      entityId: project.id,
      changes: { after: project },
      req,
    });

    sendSuccess(
      res,
      201,
      {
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
        created_at: project.createdAt,
        updated_at: project.updatedAt,
        published_at: project.publishedAt,
      },
      "Project created successfully",
    );
  },
);

router.get(
  "/",
  validate(z.object({ query: adminListQuerySchema, body: z.object({}).optional().default({}), params: z.object({}).optional().default({}) })),
  async (req, res) => {
    const { search, status, sort, page, limit } = req.query as unknown as z.infer<typeof adminListQuerySchema>;
    const pg = getPagination(page, limit);

    const where: Prisma.ProjectWhereInput = {
      ...(status ? { status } : {}),
      ...(search ? { title: { contains: search, mode: "insensitive" } } : {}),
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
          status: true,
          createdAt: true,
          updatedAt: true,
          publishedAt: true,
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
        status: project.status,
        created_at: project.createdAt,
        updated_at: project.updatedAt,
        published_at: project.publishedAt,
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

    const project = await prisma.project.findUnique({ where: { id } });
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
      created_at: project.createdAt,
      updated_at: project.updatedAt,
      published_at: project.publishedAt,
    });
  },
);

router.put(
  "/:id",
  validate(z.object({ params: idParamSchema, body: projectUpdateSchema, query: z.object({}).optional().default({}) })),
  async (req, res) => {
    const adminId = req.admin?.sub as string;
    const { id } = req.params as z.infer<typeof idParamSchema>;
    const input = req.body as z.infer<typeof projectUpdateSchema>;

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "Project not found");
    }

    let slug = existing.slug;
    if (input.title && input.title !== existing.title) {
      slug = await generateUniqueSlug("project", input.title, existing.id);
    }

    const nextStatus = input.status ?? existing.status;
    const publishedAt = existing.publishedAt ?? (nextStatus === "published" ? new Date() : null);

    const updated = await prisma.project.update({
      where: { id },
      data: {
        title: input.title,
        slug,
        description: input.description,
        fullDetails: input.full_details,
        technologies: input.technologies,
        featuredImageUrl: input.featured_image_url,
        projectLink: input.project_link,
        liveDemoLink: input.live_demo_link,
        githubLink: input.github_link,
        status: input.status,
        publishedAt,
      },
    });

    await logAudit({
      adminId,
      action: AuditAction.UPDATE,
      entityType: "PROJECT",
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
        description: updated.description,
        full_details: updated.fullDetails,
        technologies: updated.technologies,
        featured_image_url: updated.featuredImageUrl,
        project_link: updated.projectLink,
        live_demo_link: updated.liveDemoLink,
        github_link: updated.githubLink,
        status: updated.status,
        created_at: updated.createdAt,
        updated_at: updated.updatedAt,
        published_at: updated.publishedAt,
      },
      "Project updated successfully",
    );
  },
);

router.delete(
  "/:id",
  validate(z.object({ params: idParamSchema, query: z.object({}).optional().default({}), body: z.object({}).optional().default({}) })),
  async (req, res) => {
    const adminId = req.admin?.sub as string;
    const { id } = req.params as z.infer<typeof idParamSchema>;

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "Project not found");
    }

    await prisma.project.delete({ where: { id } });

    await logAudit({
      adminId,
      action: AuditAction.DELETE,
      entityType: "PROJECT",
      entityId: id,
      changes: { before: existing },
      req,
    });

    res.status(204).send();
  },
);

export default router;
