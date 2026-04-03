import { Router } from "express";
import { prisma } from "../../lib/prisma.js";
import { sendSuccess } from "../../lib/response.js";

const router = Router();

router.get("/", async (_req, res) => {
  const homepage = await prisma.homepageSettings.findUnique({ where: { singletonKey: 1 } });

  sendSuccess(res, 200, {
    description: homepage?.description ?? "",
    updated_at: homepage?.updatedAt ?? null,
  });
});

export default router;
