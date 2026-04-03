import rateLimit from "express-rate-limit";
import { sendError } from "../lib/response.js";

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    sendError(res, 429, {
      code: "RATE_LIMIT_EXCEEDED",
      message: "Too many login attempts, please try again later",
    });
  },
});

export const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    sendError(res, 429, {
      code: "RATE_LIMIT_EXCEEDED",
      message: "Too many contact submissions, please try again later",
    });
  },
});
