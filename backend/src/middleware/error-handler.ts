import { Prisma } from "@prisma/client";
import type { NextFunction, Request, Response } from "express";
import { logger } from "../config/logger.js";
import { ApiError } from "../lib/errors.js";
import { sendError } from "../lib/response.js";

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ApiError) {
    sendError(res, err.statusCode, {
      code: err.code,
      message: err.message,
      field: err.field,
      details: err.details,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    sendError(res, 409, {
      code: "CONFLICT",
      message: "Resource already exists",
      details: err.meta,
    });
    return;
  }

  logger.error("Unhandled error", {
    path: req.path,
    method: req.method,
    message: err instanceof Error ? err.message : "unknown",
    stack: err instanceof Error ? err.stack : undefined,
  });

  sendError(res, 500, {
    code: "INTERNAL_ERROR",
    message: "An error occurred. Please try again.",
  });
}
