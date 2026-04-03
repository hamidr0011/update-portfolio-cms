import type { Request, Response } from "express";
import { sendError } from "../lib/response.js";

export function notFoundHandler(_req: Request, res: Response): void {
  sendError(res, 404, {
    code: "NOT_FOUND",
    message: "Resource not found",
  });
}
