import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { sendSuccess } from "../../lib/response.js";
import { contactCreateSchema } from "../../lib/schemas.js";
import { contactLimiter } from "../../middleware/rate-limit.js";
import { validate } from "../../middleware/validate.js";

const router = Router();

router.post(
  "/",
  contactLimiter,
  validate(z.object({ body: contactCreateSchema, query: z.object({}).optional().default({}), params: z.object({}).optional().default({}) })),
  async (req, res) => {
    const input = req.body as z.infer<typeof contactCreateSchema>;

    const contact = await prisma.contact.create({
      data: {
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message,
      },
    });

    sendSuccess(
      res,
      201,
      {
        id: contact.id,
        name: contact.name,
        email: contact.email,
        subject: contact.subject,
        message: contact.message,
        created_at: contact.createdAt,
      },
      "Thank you for reaching out! I'll get back to you soon.",
    );
  },
);

export default router;
