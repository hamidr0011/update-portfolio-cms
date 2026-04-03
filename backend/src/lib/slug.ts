import { prisma } from "./prisma.js";

const slugify = (input: string): string =>
  input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

export async function generateUniqueSlug(
  table: "project" | "blogPost",
  title: string,
  ignoreId?: string,
): Promise<string> {
  const base = slugify(title) || "item";
  let candidate = base;
  let counter = 1;

  while (true) {
    const where = { slug: candidate } as const;
    const existing =
      table === "project"
        ? await prisma.project.findUnique({ where, select: { id: true } })
        : await prisma.blogPost.findUnique({ where, select: { id: true } });

    if (!existing || existing.id === ignoreId) {
      return candidate;
    }

    candidate = `${base}-${counter}`;
    counter += 1;
  }
}
