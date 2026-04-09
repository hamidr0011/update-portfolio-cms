import Link from "next/link";
import { FaGithub, FaLinkedin, FaSquareXTwitter } from "react-icons/fa6";

const year = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="mx-2 mb-2 rounded-[32px] border border-[var(--color-border)] bg-[var(--color-bg-solid)] text-[var(--color-text-inverse)]">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-5 px-4 py-8 md:flex-row md:items-center md:px-8">
        <p className="text-sm">{`© ${year} Hamid Rahimi. All rights reserved.`}</p>

        <div className="flex items-center gap-4" aria-label="Social links">
          <Link href="https://github.com" aria-label="GitHub" target="_blank">
            <FaGithub className="h-5 w-5" />
          </Link>
          <Link href="https://linkedin.com" aria-label="LinkedIn" target="_blank">
            <FaLinkedin className="h-5 w-5" />
          </Link>
          <Link href="https://x.com" aria-label="Twitter/X" target="_blank">
            <FaSquareXTwitter className="h-5 w-5" />
          </Link>
        </div>

        <div className="flex gap-4 text-sm">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
