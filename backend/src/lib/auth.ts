import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter")
  .regex(/[0-9]/, "Password must include at least one number")
  .regex(/[^a-zA-Z0-9]/, "Password must include at least one special character");

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createAccessToken(sub: string, email: string): string {
  return jwt.sign({ sub, email, type: "access" }, env.ADMIN_JWT_SECRET, {
    expiresIn: env.JWT_EXPIRY as SignOptions["expiresIn"],
  });
}

export function createRefreshToken(sub: string, email: string): string {
  return jwt.sign({ sub, email, type: "refresh" }, env.ADMIN_JWT_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRY as SignOptions["expiresIn"],
  });
}
