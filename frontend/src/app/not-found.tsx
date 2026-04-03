import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl space-y-4 py-24 text-center">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p className="text-[var(--color-muted)]">The page you are looking for does not exist.</p>
      <Link href="/" className="text-sm font-semibold text-[var(--color-primary)]">
        Return Home
      </Link>
    </div>
  );
}
