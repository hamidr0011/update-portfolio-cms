"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 mx-auto mt-4 w-full max-w-6xl rounded-[32px] border border-[var(--color-border)] bg-[color:var(--color-bg-solid)]">
      <div className="grid w-full grid-cols-[auto_1fr] items-center px-6 py-3">
        <Link href="/" className="justify-self-start text-lg font-semibold tracking-tight text-white">
          Hamid.dev
        </Link>

        <nav className="hidden items-center gap-6 justify-self-end md:flex" aria-label="Primary">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full border border-transparent px-4 py-2 text-sm text-[var(--color-text-inverse)] transition",
                  active && "border-[var(--color-primary)] bg-[var(--color-surface-3)] text-[var(--color-text-inverse)]",
                )}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <Button
          variant="ghost"
          className="justify-self-end rounded-full border border-[var(--color-border)] text-[var(--color-text-inverse)] md:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label="Toggle menu"
        >
          Menu
        </Button>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          className="mx-4 mb-4 rounded-[28px] border border-[var(--color-border)] bg-[var(--color-bg-solid)] px-4 py-3 md:hidden"
          aria-label="Mobile"
        >
          <ul className="space-y-2">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "block rounded-full px-4 py-2 text-sm text-[var(--color-text-inverse)]",
                      active && "bg-[var(--color-surface-3)] text-[var(--color-text-inverse)]",
                    )}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
