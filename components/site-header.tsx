import Link from "next/link";
import { CommandMenu, type PaletteTool } from "@/components/command-menu";
import { GitHubIcon } from "@/components/github-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { repoUrl, siteName } from "@/lib/site";

export function SiteHeader({ tools }: { tools: PaletteTool[] }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 rounded-md font-semibold tracking-tight">
          <span
            aria-hidden
            className="grid size-7 place-items-center rounded-md bg-primary text-sm font-bold text-primary-foreground"
          >
            Z
          </span>
          {siteName}
        </Link>
        <nav aria-label="Site" className="ml-auto flex items-center gap-1.5">
          <CommandMenu tools={tools} />
          <Button asChild variant="ghost" size="icon">
            <a href={repoUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub repository (opens in a new tab)">
              <GitHubIcon className="size-4" />
            </a>
          </Button>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
