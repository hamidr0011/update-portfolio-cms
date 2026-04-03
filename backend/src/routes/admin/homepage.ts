import { AuditAction } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { logAudit } from "../../lib/audit.js";
import { prisma } from "../../lib/prisma.js";
import { sendSuccess } from "../../lib/response.js";
import { homepageUpdateSchema } from "../../lib/schemas.js";
import { requireAuth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";

const router = Router();

router.use(requireAuth);

router.get("/", async (_req, res) => {
  const homepage = await prisma.homepageSettings.findUnique({ where: { singletonKey: 1 } });

  if (!homepage) {
    const created = await prisma.homepageSettings.create({
      data: { singletonKey: 1, description: "" },
    });

    sendSuccess(res, 200, {
      description: created.description ?? "",
      updated_at: created.updatedAt,
    });
    return;
  }

  sendSuccess(res, 200, {
    description: homepage.description ?? "",
    updated_at: homepage.updatedAt,
  });
});

router.put(
  "/",
  validate(z.object({ body: homepageUpdateSchema, query: z.object({}).optional().default({}), params: z.object({}).optional().default({}) })),
  async (req, res) => {
    const adminId = req.admin?.sub as string;
    const input = req.body as z.infer<typeof homepageUpdateSchema>;

    const existing = await prisma.homepageSettings.findUnique({ where: { singletonKey: 1 } });

    const record = await prisma.homepageSettings.upsert({
      where: { singletonKey: 1 },
      create: {
        singletonKey: 1,
        description: input.description ?? "",
        updatedById: adminId,
      },
      update: {
        description: input.description ?? "",
        updatedById: adminId,
      },
    });

    await logAudit({
      adminId,
      action: AuditAction.UPDATE,
      entityType: "HOMEPAGE",
      entityId: record.id,
      changes: {
        before: existing ? { description: existing.description } : null,
        after: { description: record.description },
      },
      req,
    });

    sendSuccess(
      res,
      200,
      {
        description: record.description ?? "",
        updated_at: record.updatedAt,
      },
      "Homepage updated successfully",
    );
  },
);

export default router;
