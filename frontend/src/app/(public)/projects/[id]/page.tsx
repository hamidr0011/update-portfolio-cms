import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getProjectById, getProjects } from "@/lib/api";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    return { title: "Project not found" };
  }

  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/projects/${project.id}` },
    openGraph: {
      title: project.title,
      description: project.description,
      type: "article",
      url: `/projects/${project.id}`,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  const related = (await getProjects()).filter((item) => item.id !== project.id).slice(0, 3);

  return (
    <div className="space-y-8">
      <Link href="/projects" className="text-sm text-[var(--color-primary)]">
        Back to Projects
      </Link>
      <div className="relative h-72 w-full overflow-hidden border border-[var(--color-border)]">
        <Image
          src={project.featuredImage ?? "/placeholder-project.jpg"}
          alt={`${project.title} hero image`}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>

      <div className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">{project.title}</h1>
        <p className="max-w-3xl text-[var(--color-muted)]">{project.description}</p>
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <Badge key={tech}>{tech}</Badge>
          ))}
        </div>
        {project.projectUrl ? (
          <a href={project.projectUrl} target="_blank" rel="noreferrer">
            <Button>Open Project Link</Button>
          </a>
        ) : null}
      </div>

      <article className="prose max-w-none prose-zinc dark:prose-invert">
        <p>{project.content}</p>
      </article>

      <section className="space-y-4 border-t border-[var(--color-border)] pt-6">
        <h2 className="text-2xl font-semibold">Related Projects</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {related.map((item) => (
            <Link key={item.id} href={`/projects/${item.id}`} className="border border-[var(--color-border)] p-4 text-sm">
              {item.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
