import { Router } from "express";
import { prisma } from "../../lib/prisma.js";
import { sendSuccess } from "../../lib/response.js";
import { requireAuth } from "../../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.get("/", async (_req, res) => {
  const [
    totalProjects,
    publishedProjects,
    draftProjects,
    totalBlogPosts,
    publishedBlogPosts,
    draftBlogPosts,
    totalContacts,
    unreadContacts,
    recentProjects,
    recentBlogPosts,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { status: "published" } }),
    prisma.project.count({ where: { status: "draft" } }),
    prisma.blogPost.count(),
    prisma.blogPost.count({ where: { status: "published" } }),
    prisma.blogPost.count({ where: { status: "draft" } }),
    prisma.contact.count(),
    prisma.contact.count({ where: { read: false } }),
    prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, title: true, slug: true, status: true, createdAt: true },
    }),
    prisma.blogPost.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, title: true, slug: true, status: true, createdAt: true },
    }),
  ]);

  sendSuccess(res, 200, {
    stats: {
      total_projects: totalProjects,
      published_projects: publishedProjects,
      draft_projects: draftProjects,
      total_blog_posts: totalBlogPosts,
      published_blog_posts: publishedBlogPosts,
      draft_blog_posts: draftBlogPosts,
      total_contacts: totalContacts,
      unread_contacts: unreadContacts,
    },
    recent_projects: recentProjects.map((project) => ({
      id: project.id,
      title: project.title,
      slug: project.slug,
      status: project.status,
      created_at: project.createdAt,
    })),
    recent_blog_posts: recentBlogPosts.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      status: post.status,
      created_at: post.createdAt,
    })),
  });
});

export default router;
