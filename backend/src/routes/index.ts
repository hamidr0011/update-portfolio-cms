import { Router } from "express";
import type { RequestHandler } from "express";
import adminAuthRoutes from "./admin/auth.js";
import adminBlogRoutes from "./admin/blog.js";
import adminDashboardRoutes from "./admin/dashboard.js";
import adminHomepageRoutes from "./admin/homepage.js";
import adminProjectRoutes from "./admin/projects.js";
import compatRoutes from "./compat.js";
import blogRoutes from "./public/blog.js";
import contactRoutes from "./public/contact.js";
import homepageRoutes from "./public/homepage.js";
import projectRoutes from "./public/projects.js";

const router = Router();

const deprecatedAlias = (canonicalPath: string): RequestHandler => (_req, res, next): void => {
	res.setHeader("Deprecation", "true");
	res.setHeader("Sunset", "Wed, 31 Dec 2026 23:59:59 GMT");
	res.setHeader("Link", `<${canonicalPath}>; rel=\"successor-version\"`);
	next();
};

router.use(compatRoutes);

router.use("/projects", projectRoutes);
router.use("/blog-posts", blogRoutes);
router.use("/contact", contactRoutes);
router.use("/homepage", homepageRoutes);

router.use("/auth", adminAuthRoutes);
router.use("/admin", deprecatedAlias("/api/auth/login and /api/auth/change-password"), adminAuthRoutes);
router.use("/admin/projects", adminProjectRoutes);
router.use("/admin/blog-posts", adminBlogRoutes);
router.use("/admin/homepage", adminHomepageRoutes);
router.use("/admin/dashboard", adminDashboardRoutes);

// Legacy write-path aliases for transition period.
router.use("/projects", deprecatedAlias("/api/admin/projects"), adminProjectRoutes);
router.use("/blog-posts", deprecatedAlias("/api/admin/blog-posts"), adminBlogRoutes);

export default router;
