import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  ADMIN_JWT_SECRET: z.string().min(32),
  JWT_EXPIRY: z.string().default("1h"),
  REFRESH_TOKEN_EXPIRY: z.string().default("7d"),
  FRONTEND_URL: z.string().url().default("http://localhost:3000"),
  FRONTEND_URL_PROD: z.string().url().optional(),
  LOG_LEVEL: z.string().default("debug"),
  MAX_REQUEST_SIZE: z.string().default("10mb"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
