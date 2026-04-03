import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { sendError } from "../lib/response.js";

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : undefined;

  if (!token) {
    sendError(res, 401, {
      code: "UNAUTHORIZED",
      message: "Missing authentication token",
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, env.ADMIN_JWT_SECRET) as Request["admin"];
    if (!decoded || decoded.type !== "access") {
      sendError(res, 401, {
        code: "INVALID_TOKEN",
        message: "Invalid or expired token",
      });
      return;
    }

    req.admin = decoded;
    next();
  } catch {
    sendError(res, 401, {
      code: "INVALID_TOKEN",
      message: "Invalid or expired token",
    });
  }
}
