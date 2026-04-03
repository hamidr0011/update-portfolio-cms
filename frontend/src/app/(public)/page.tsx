import Link from "next/link";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { BlogCard } from "@/components/sections/blog-card";
import { ProjectCard } from "@/components/sections/project-card";
import { SectionTitle } from "@/components/sections/section-title";
import { HeroCube } from "@/components/three-d/hero-cube";
import { Button } from "@/components/ui/button";
import { getBlogPosts, getProjects, getSiteSettings } from "@/lib/api";

export const metadata = {
  title: "Hamid Rahimi | Portfolio",
  description: "Software Engineer, AI Specialist, and Data Scientist portfolio with projects, articles, and contact details.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Hamid Rahimi | Portfolio",
    description: "Software Engineer, AI Specialist, and Data Scientist portfolio with projects, articles, and contact details.",
    url: "/",
    type: "website",
  },
};

export default async function HomePage() {
  const [projects, blogPosts, settings] = await Promise.all([
    getProjects(),
    getBlogPosts(),
    getSiteSettings(),
  ]);

  return (
    <div className="space-y-24">
      <section className="grid min-h-[80vh] items-center gap-8 md:grid-cols-2">
        <div className="space-y-6">
          <p className="text-xs font-semibold tracking-[0.2em] text-[var(--color-primary)] uppercase">
            Software Engineer | AI Specialist | Data Scientist
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-[var(--color-text)] md:text-6xl">
            {settings.heroHeadline}
          </h1>
          <p className="max-w-xl text-lg text-[var(--color-muted)]">{settings.heroSubtitle}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/projects">
              <Button>View Projects</Button>
            </Link>
            <Link href="/contact">
              <Button variant="secondary">Get in Touch</Button>
            </Link>
          </div>
        </div>
        <div className="relative">
          <HeroCube />
        </div>
      </section>

      <section>
        <SectionTitle
          eyebrow="Selected Work"
          title="Featured Projects"
          description="A snapshot of practical systems I have built across software, data, and AI domains."
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.slice(0, 3).map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
        <div className="mt-8">
          <Link href="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)]">
            Browse All Projects
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section>
        <SectionTitle
          eyebrow="Writing"
          title="Latest Articles"
          description="Notes on software architecture, machine learning operations, and practical product engineering."
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {blogPosts.slice(0, 3).map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
        <div className="mt-8">
          <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)]">
            Read All Articles
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="grid gap-6 border border-[var(--color-border)] bg-[var(--color-surface)] p-8 md:grid-cols-2">
        <div>
          <SectionTitle eyebrow="About" title="Human-Centered Engineering" />
          <p className="text-[var(--color-muted)]">{settings.aboutText}</p>
        </div>
        <div className="space-y-3">
          <h3 className="text-xl font-semibold">Core Skills</h3>
          <ul className="space-y-2 text-[var(--color-muted)]">
            <li>Full-stack product engineering with TypeScript and Python</li>
            <li>Production ML pipelines and data platform design</li>
            <li>Performance, accessibility, and UX-first frontends</li>
          </ul>
        </div>
      </section>

      <section className="border border-[var(--color-border)] bg-[linear-gradient(120deg,rgba(13,148,136,0.1),rgba(37,99,235,0.09))] p-8">
        <h2 className="text-3xl font-semibold tracking-tight">Let&apos;s Work Together</h2>
        <p className="mt-3 max-w-2xl text-[var(--color-muted)]">{settings.contactPitch}</p>
        <div className="mt-6">
          <Link href="/contact">
            <Button>Start a Conversation</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
