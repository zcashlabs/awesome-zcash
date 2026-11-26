import Link from "next/link";
import { CommandMenu, type PaletteTool } from "@/components/command-menu";
import { GitHubIcon } from "@/components/github-icon";
import { MobileNav } from "@/components/mobile-nav";
import { LogoMark } from "@/components/site-bits";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { addToolUrl, repoUrl, siteName } from "@/lib/site";

const NAV = [
  { href: "/#tools", label: "Tools" },
  { href: "/#categories", label: "Categories" },
  { href: addToolUrl, label: "Submit", external: true },
];

export function SiteHeader({ tools }: { tools: PaletteTool[] }) {
  return (
    <header className="glass sticky top-0 z-40 border-b">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-md font-semibold tracking-tight">
          <LogoMark />
          {siteName}
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 text-sm text-muted-foreground md:flex">
          {NAV.map((l) => (
            <a
              key={l.label}
              href={l.href}
              {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="rounded-md px-2.5 py-1.5 transition-colors hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <CommandMenu tools={tools} />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" asChild className="size-9">
                <a href={repoUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub repository (opens in a new tab)">
                  <GitHubIcon className="size-4" />
                </a>
              </Button>
            </TooltipTrigger>
            <TooltipContent>awesome-zcash on GitHub</TooltipContent>
          </Tooltip>
          <ThemeToggle />
          <MobileNav links={NAV} />
        </div>
      </div>
    </header>
  );
}
