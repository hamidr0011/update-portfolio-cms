import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { BlogPost } from "@/types";

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <Card className="group overflow-hidden p-0">
      <div className="relative h-44 w-full overflow-hidden">
        <Image
          src={post.featuredImage ?? "/placeholder-blog.jpg"}
          alt={`${post.title} article cover image`}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="space-y-4 p-5">
        <p className="text-xs text-[var(--color-muted)]">
          {post.publishDate ? formatDate(post.publishDate) : "Draft"} • {post.readTimeMinutes ?? 4} min read
        </p>
        <h3 className="text-xl font-semibold tracking-tight text-[var(--color-text)]">{post.title}</h3>
        <p className="line-clamp-3 text-sm text-[var(--color-muted)]">{post.excerpt ?? "Read this article."}</p>

        <Link href={`/blog/${post.slug}`} className="text-sm font-semibold text-[var(--color-primary)]">
          Read Article
        </Link>
      </div>
    </Card>
  );
}
