import { AuditAction } from "@prisma/client";
import type { Request } from "express";
import { prisma } from "./prisma.js";

export async function logAudit(params: {
  adminId?: string;
  action: AuditAction;
  entityType?: string;
  entityId?: string;
  changes?: unknown;
  req?: Request;
}): Promise<void> {
  await prisma.auditLog.create({
    data: {
      adminId: params.adminId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      changes: params.changes as object | undefined,
      ipAddress: params.req?.ip,
      userAgent: params.req?.get("user-agent") ?? undefined,
    },
  });
}
