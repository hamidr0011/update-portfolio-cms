import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Project } from "@/types";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Card className="group overflow-hidden p-0">
      <div className="relative h-44 w-full overflow-hidden">
        <Image
          src={project.featuredImage ?? "/placeholder-project.jpg"}
          alt={`${project.title} project preview`}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="space-y-4 p-5">
        <h3 className="text-xl font-semibold tracking-tight text-[var(--color-text)]">{project.title}</h3>
        <p className="line-clamp-3 text-sm text-[var(--color-muted)]">{project.description}</p>

        <div className="flex flex-wrap gap-2">
          {project.technologies.slice(0, 4).map((tech) => (
            <Badge key={tech}>{tech}</Badge>
          ))}
        </div>

        <Link href={`/projects/${project.id}`} className="text-sm font-semibold text-[var(--color-primary)]">
          View Project
        </Link>
      </div>
    </Card>
  );
}
