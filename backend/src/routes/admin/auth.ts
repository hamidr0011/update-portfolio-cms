import { AuditAction } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { comparePassword, createAccessToken, createRefreshToken, hashPassword } from "../../lib/auth.js";
import { logAudit } from "../../lib/audit.js";
import { ApiError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { sendSuccess } from "../../lib/response.js";
import { changePasswordSchema, loginSchema } from "../../lib/schemas.js";
import { requireAuth } from "../../middleware/auth.js";
import { loginLimiter } from "../../middleware/rate-limit.js";
import { validate } from "../../middleware/validate.js";

const router = Router();

router.post(
  "/login",
  loginLimiter,
  validate(z.object({ body: loginSchema, query: z.object({}).optional().default({}), params: z.object({}).optional().default({}) })),
  async (req, res) => {
    const input = req.body as z.infer<typeof loginSchema>;

    const admin = await prisma.admin.findUnique({ where: { email: input.email } });
    const isValid = admin ? await comparePassword(input.password, admin.passwordHash) : false;

    if (!admin || !isValid) {
      await logAudit({
        action: AuditAction.LOGIN,
        entityType: "ADMIN",
        changes: { success: false, email: input.email },
        req,
      });
      throw new ApiError(401, "UNAUTHORIZED", "Invalid credentials");
    }

    await prisma.admin.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    const token = createAccessToken(admin.id, admin.email);
    const refreshToken = createRefreshToken(admin.id, admin.email);

    await logAudit({
      adminId: admin.id,
      action: AuditAction.LOGIN,
      entityType: "ADMIN",
      entityId: admin.id,
      changes: { success: true },
      req,
    });

    sendSuccess(res, 200, {
      admin_id: admin.id,
      email: admin.email,
      name: admin.name,
      token,
      expires_in: 3600,
      refresh_token: refreshToken,
    });
  },
);

router.post(
  "/change-password",
  requireAuth,
  validate(
    z.object({
      body: changePasswordSchema,
      query: z.object({}).optional().default({}),
      params: z.object({}).optional().default({}),
    }),
  ),
  async (req, res) => {
    const adminId = req.admin?.sub;
    if (!adminId) {
      throw new ApiError(401, "UNAUTHORIZED", "Unauthorized");
    }

    const input = req.body as z.infer<typeof changePasswordSchema>;
    const admin = await prisma.admin.findUnique({ where: { id: adminId } });

    if (!admin) {
      throw new ApiError(404, "NOT_FOUND", "Admin not found");
    }

    const validCurrent = await comparePassword(input.current_password, admin.passwordHash);
    if (!validCurrent) {
      throw new ApiError(401, "UNAUTHORIZED", "Current password is incorrect");
    }

    const newHash = await hashPassword(input.new_password);

    await prisma.admin.update({
      where: { id: adminId },
      data: { passwordHash: newHash },
    });

    await logAudit({
      adminId,
      action: AuditAction.PASSWORD_CHANGE,
      entityType: "ADMIN",
      entityId: adminId,
      changes: { changedAt: new Date().toISOString() },
      req,
    });

    sendSuccess(res, 200, null, "Password changed successfully");
  },
);

export default router;
