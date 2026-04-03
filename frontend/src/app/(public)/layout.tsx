import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2 focus:text-black">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="mx-auto min-h-[70vh] w-full max-w-6xl px-4 py-10 md:px-8 md:py-14">
        {children}
      </main>
      <Footer />
    </div>
  );
}
