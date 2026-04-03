import { BlogPost, ContactMessage, Project, SiteSettings } from "@/types";

const now = new Date().toISOString();

export const mockProjects: Project[] = [
  {
    id: "proj-1",
    title: "Predictive Maintenance Pipeline",
    description:
      "ML pipeline for equipment failure prediction using time-series telemetry.",
    content:
      "This project combines feature engineering, anomaly scoring, and deployment workflows to reduce downtime in industrial systems.",
    technologies: ["Python", "FastAPI", "TensorFlow", "PostgreSQL"],
    featuredImage:
      "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=80",
    projectUrl: "https://github.com/example/predictive-maintenance",
    status: "published",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "proj-2",
    title: "Portfolio Analytics Dashboard",
    description:
      "Interactive dashboard with KPI trends and anomaly alerts for growth teams.",
    content:
      "A full-stack analytics portal with secure role-based access and optimized chart rendering.",
    technologies: ["Next.js", "TypeScript", "Supabase", "Recharts"],
    featuredImage:
      "https://images.unsplash.com/photo-1551281044-8b33c2f6f93b?auto=format&fit=crop&w=1200&q=80",
    projectUrl: "https://github.com/example/analytics-dashboard",
    status: "published",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "proj-3",
    title: "NLP Resume Ranker",
    description:
      "Semantic matching engine that ranks candidate profiles to job descriptions.",
    content:
      "Built embeddings-based ranking and explainable scoring with confidence metrics for recruiting workflows.",
    technologies: ["NLP", "PyTorch", "Node.js", "Docker"],
    featuredImage:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
    projectUrl: "https://github.com/example/nlp-resume-ranker",
    status: "published",
    createdAt: now,
    updatedAt: now,
  },
];

export const mockBlogPosts: BlogPost[] = [
  {
    id: "blog-1",
    title: "Designing ML Systems for Reliability",
    excerpt: "Practical patterns for shipping ML features without brittle behavior.",
    content:
      "# Designing ML Systems for Reliability\n\nReliable ML systems need strong data contracts, versioning, and post-deployment monitoring.",
    contentFormat: "markdown",
    tags: ["AI", "MLOps"],
    category: "Machine Learning",
    featuredImage:
      "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    author: "Hamid",
    publishDate: now,
    slug: "designing-ml-systems-for-reliability",
    readTimeMinutes: 6,
    seoDescription: "A pragmatic guide to robust production machine learning systems.",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "blog-2",
    title: "From Prototype to Product in Next.js",
    excerpt: "How to move from quick demos to maintainable production code.",
    content:
      "# From Prototype to Product in Next.js\n\nStart with shared primitives, strict typing, and predictable data fetching patterns.",
    contentFormat: "markdown",
    tags: ["Web Dev", "Next.js"],
    category: "Frontend",
    featuredImage:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    author: "Hamid",
    publishDate: now,
    slug: "from-prototype-to-product-in-nextjs",
    readTimeMinutes: 5,
    seoDescription: "A systems-first approach to scaling Next.js frontend projects.",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "blog-3",
    title: "Data Contracts That Save Teams",
    excerpt: "Stop pipeline failures with clear schema ownership and versioning.",
    content:
      "# Data Contracts That Save Teams\n\nData contracts reduce ambiguity between producers and consumers and improve velocity.",
    contentFormat: "markdown",
    tags: ["Data Engineering"],
    category: "Data",
    featuredImage:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    author: "Hamid",
    publishDate: now,
    slug: "data-contracts-that-save-teams",
    readTimeMinutes: 4,
    seoDescription: "Reduce data breakages with practical data contracts.",
    createdAt: now,
    updatedAt: now,
  },
];

export const mockSettings: SiteSettings = {
  siteName: "Hamid Rahimi",
  siteDescription: "Software Engineer, AI Specialist, and Data Scientist",
  heroHeadline: "Building robust software and intelligent systems that ship.",
  heroSubtitle:
    "I design and deliver full-stack products with strong data and ML foundations.",
  aboutText:
    "I am a software engineer focused on AI-driven product development, production ML systems, and user-centered digital experiences. I care deeply about reliability, usability, and business impact.",
  contactPitch:
    "Looking for a technical partner for your next platform, data product, or AI initiative?",
  socials: {
    github: "https://github.com/",
    linkedin: "https://linkedin.com/",
    twitter: "https://x.com/",
    email: "mailto:hello@example.com",
  },
};

export const mockContactMessages: ContactMessage[] = [
  {
    id: "msg-1",
    name: "Ava Thompson",
    email: "ava.thompson@example.com",
    subject: "AI product collaboration",
    message: "Hi Hamid, we are building a recommendation engine MVP and need help with architecture and deployment.",
    createdAt: now,
  },
  {
    id: "msg-2",
    name: "Daniel Park",
    email: "daniel.park@example.com",
    subject: "Freelance full-stack project",
    message: "We need a modern dashboard with analytics and role-based admin access. Can we discuss timeline and budget?",
    createdAt: now,
  },
];
