import Link from "next/link";
import { Logo } from "@/app/components/Logo";
import { SectionsDropdown } from "@/components/SectionsDropdown";
import { ThemeToggle } from "@/components/ThemeToggle";
import { canvasCopy } from "@/content/canvas/copy";
import { CanvasEditor } from "./CanvasEditor";

/** Full-height page: site navigation on top, the board filling the rest. */
export function CanvasPage() {
  const { brand, page } = canvasCopy.nav;
  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <nav className="z-50 shrink-0 border-b border-line bg-background/80 backdrop-blur-2xl">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2 transition-opacity hover:opacity-80">
            <Logo />
            <span className="truncate text-base font-bold sm:text-lg">{brand}</span>
            <span className="hidden text-sm text-muted sm:inline" aria-hidden>
              / {page}
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            {/* The panel opens leftwards on phones, where it would otherwise run off-screen. */}
            <SectionsDropdown locale="uz" className="max-sm:[&>div]:left-auto max-sm:[&>div]:right-0" />
            <ThemeToggle />
          </div>
        </div>
      </nav>
      <main className="min-h-0 flex-1">
        <h1 className="sr-only">{page}</h1>
        <CanvasEditor />
      </main>
    </div>
  );
}
