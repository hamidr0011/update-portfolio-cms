export function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-8 space-y-2">
      {eyebrow ? (
        <p className="text-xs font-semibold tracking-[0.22em] text-[var(--color-primary)] uppercase">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-3xl font-semibold tracking-tight text-[var(--color-text)] md:text-4xl">
        {title}
      </h2>
      {description ? <p className="max-w-2xl text-[var(--color-muted)]">{description}</p> : null}
    </div>
  );
}
