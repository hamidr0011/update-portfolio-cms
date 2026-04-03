import type { Response } from "express";

type ErrorBody = {
  code: string;
  message: string;
  field?: string;
  details?: unknown;
};

export function sendSuccess<T>(res: Response, statusCode: number, data: T, message?: string, extra?: Record<string, unknown>): void {
  res.status(statusCode).json({
    status: "success",
    data,
    ...(message ? { message } : {}),
    ...(extra ?? {}),
  });
}

export function sendError(res: Response, statusCode: number, error: ErrorBody): void {
  res.status(statusCode).json({
    status: "error",
    error,
  });
}
