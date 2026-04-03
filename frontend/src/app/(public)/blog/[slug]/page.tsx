import Link from "next/link";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { getBlogPostBySlug, getBlogPosts } from "@/lib/api";

function sanitizeHtmlForRendering(value: string) {
  return value
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son\w+\s*=\s*'[^']*'/gi, "");
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    return { title: "Article not found" };
  }

  return {
    title: post.title,
    description: post.seoDescription ?? post.excerpt ?? post.title,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.seoDescription ?? post.excerpt ?? post.title,
      type: "article",
      url: `/blog/${post.slug}`,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const related = (await getBlogPosts())
    .filter((entry) => entry.slug !== post.slug)
    .slice(0, 3);

  return (
    <article className="space-y-8">
      <Link href="/blog" className="text-sm text-[var(--color-primary)]">
        Back to Blog
      </Link>

      <div className="relative h-72 w-full overflow-hidden border border-[var(--color-border)]">
        <Image
          src={post.featuredImage ?? "/placeholder-blog.jpg"}
          alt={`${post.title} featured image`}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>

      <header className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">{post.title}</h1>
        <p className="text-sm text-[var(--color-muted)]">
          {post.author} • {post.publishDate ? formatDate(post.publishDate) : "Draft"} • {post.readTimeMinutes ?? 4} min read
        </p>
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
      </header>

      {post.contentFormat === "html" ? (
        <div
          className="prose max-w-none prose-zinc prose-headings:text-[var(--color-text)] prose-p:text-[var(--color-muted)]"
          dangerouslySetInnerHTML={{ __html: sanitizeHtmlForRendering(post.content) }}
        />
      ) : post.contentFormat === "code" ? (
        <pre className="overflow-x-auto border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-muted)]">
          <code>{post.content}</code>
        </pre>
      ) : (
        <div className="prose max-w-none prose-zinc prose-headings:text-[var(--color-text)] prose-p:text-[var(--color-muted)]">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
        </div>
      )}

      <section className="flex flex-wrap gap-3 border-t border-[var(--color-border)] pt-6">
        <a
          href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(`http://localhost:3000/blog/${post.slug}`)}&title=${encodeURIComponent(post.title)}`}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-semibold text-[var(--color-primary)]"
        >
          Share on LinkedIn
        </a>
        <a
          href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(`http://localhost:3000/blog/${post.slug}`)}&text=${encodeURIComponent(post.title)}`}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-semibold text-[var(--color-primary)]"
        >
          Share on X
        </a>
      </section>

      <section className="space-y-3 border-t border-[var(--color-border)] pt-6">
        <h2 className="text-2xl font-semibold">Related Posts</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {related.map((entry) => (
            <Link key={entry.id} href={`/blog/${entry.slug}`} className="border border-[var(--color-border)] p-3 text-sm">
              {entry.title}
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
