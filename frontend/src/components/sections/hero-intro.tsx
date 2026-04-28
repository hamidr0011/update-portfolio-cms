"use client";

import { ReactNode } from "react";

function renderWords(text: string, baseDelay = 0, step = 0.04): ReactNode {
  const words = text.trim().split(/\s+/);

  return words.map((word, index) => (
    <span
      key={`${word}-${index}`}
      className="word-fade"
      style={{ animationDelay: `${baseDelay + index * step}s` }}
      aria-hidden="true"
    >
      {word}
      {index < words.length - 1 ? "\u00A0" : ""}
    </span>
  ));
}

export function HeroIntro({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="space-y-6">
      <p
        className="text-xs font-semibold tracking-[0.2em] text-[var(--color-primary)] uppercase"
        aria-label={eyebrow}
      >
        {renderWords(eyebrow)}
      </p>
      <h1
        className="text-4xl font-bold tracking-tight text-[var(--color-text)] md:text-6xl"
        aria-label={title}
      >
        {renderWords(title)}
      </h1>
      <p className="max-w-xl text-lg text-[var(--color-muted)]" aria-label={subtitle}>
        {renderWords(subtitle)}
      </p>
    </div>
  );
}
