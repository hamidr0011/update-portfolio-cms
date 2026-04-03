import type { NextFunction, Request, Response } from "express";
import type { z } from "zod";
import { sendError } from "../lib/response.js";

export function validate<T extends z.ZodTypeAny>(schema: T) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      sendError(res, 400, {
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        details,
      });
      return;
    }

    req.body = parsed.data.body;
    req.query = parsed.data.query as Request["query"];
    req.params = parsed.data.params as Request["params"];
    next();
  };
}
