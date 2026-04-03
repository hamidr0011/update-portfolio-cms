import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = {
  homepageSettings: {
    findUnique: vi.fn(),
  },
  contact: {
    create: vi.fn(),
  },
  project: {
    count: vi.fn(),
    findMany: vi.fn(),
  },
  blogPost: {
    count: vi.fn(),
  },
  auditLog: {
    create: vi.fn(),
  },
};

vi.mock("../src/lib/prisma.js", () => ({
  prisma: prismaMock,
}));

const { default: app } = await import("../src/app.js");

describe("API integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns health status", async () => {
    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("returns homepage payload envelope", async () => {
    prismaMock.homepageSettings.findUnique.mockResolvedValue({
      description: "About text",
      updatedAt: new Date("2026-01-10T10:00:00.000Z"),
    });

    const res = await request(app).get("/api/homepage");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    expect(res.body.data.description).toBe("About text");
  });

  it("validates contact payload", async () => {
    const res = await request(app).post("/api/contact").send({
      name: "A",
      email: "bad-email",
      message: "short",
    });

    expect(res.status).toBe(400);
    expect(res.body.status).toBe("error");
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("creates contact with valid payload", async () => {
    prismaMock.contact.create.mockResolvedValue({
      id: "contact-1",
      name: "John Doe",
      email: "john@example.com",
      subject: "Hello",
      message: "This is a valid contact message.",
      createdAt: new Date("2026-02-01T10:30:00.000Z"),
    });

    const res = await request(app).post("/api/contact").send({
      name: "John Doe",
      email: "john@example.com",
      subject: "Hello",
      message: "This is a valid contact message.",
    });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("success");
    expect(res.body.data.id).toBe("contact-1");
  });

  it("returns paginated published projects", async () => {
    prismaMock.project.count.mockResolvedValue(1);
    prismaMock.project.findMany.mockResolvedValue([
      {
        id: "p-1",
        title: "AI Chatbot",
        slug: "ai-chatbot",
        description: "GPT-powered chatbot",
        technologies: ["Python", "OpenAI"],
        featuredImageUrl: "https://cdn.example.com/a.jpg",
        projectLink: "https://example.com",
        status: "published",
        publishedAt: new Date("2026-01-01T00:00:00.000Z"),
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    ]);

    const res = await request(app).get("/api/projects?page=1&limit=10");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.pagination.total).toBe(1);
  });
});
