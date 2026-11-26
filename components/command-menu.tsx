"use client";

import { useRouter, usePathname } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Hash, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { CATEGORIES, STATUS_LABELS, type Category, type Status } from "@/lib/constants";

export interface PaletteTool {
  id: string;
  name: string;
  category: Category;
  status: Status;
  description: string;
}

export const JUMP_EVENT = "zcash-toolkit:jump-to-category";

function subscribeNoop() {
  return () => {};
}
function getIsMac() {
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function scrollToCategory(slug: string) {
  const el = document.getElementById(slug);
  if (!el) return false;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  const heading = el.querySelector<HTMLElement>("h2");
  heading?.focus({ preventScroll: true });
  history.replaceState(null, "", `${location.pathname}${location.search}#${slug}`);
  return true;
}

export function CommandMenu({ tools }: { tools: PaletteTool[] }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isMac = useSyncExternalStore(subscribeNoop, getIsMac, () => true);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const jump = useCallback(
    (slug: string) => {
      setOpen(false);
      if (pathname === "/") {
        // Let the dialog close and restore focus first, then move to the section.
        setTimeout(() => {
          if (!scrollToCategory(slug)) window.dispatchEvent(new CustomEvent(JUMP_EVENT, { detail: slug }));
        }, 0);
      } else {
        router.push(`/#${slug}`);
      }
    },
    [pathname, router],
  );

  return (
    <>
      <Button
        variant="outline"
        className="h-9 justify-between gap-3 px-3 text-muted-foreground sm:w-56"
        onClick={() => setOpen(true)}
        aria-label="Search tools"
        aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}
      >
        <span className="flex items-center gap-2">
          <Search className="size-4" aria-hidden />
          <span className="hidden sm:inline">Search tools</span>
        </span>
        <kbd className="hidden rounded border border-input bg-muted px-1.5 font-mono text-xs text-foreground sm:inline">
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search Zcash tools"
        description="Type to find a tool, then press Enter to open its page."
      >
        <CommandInput placeholder="Search tools and categories" aria-label="Search tools and categories" />
        <CommandList className="max-h-[60vh]">
          <CommandEmpty>No tools found.</CommandEmpty>
          {CATEGORIES.map((c) => {
            const items = tools.filter((t) => t.category === c.slug);
            if (!items.length) return null;
            return (
              <CommandGroup key={c.slug} heading={c.label}>
                {items.map((t) => (
                  <CommandItem
                    key={t.id}
                    value={`${t.name} ${t.id}`}
                    keywords={[c.label, t.description]}
                    onSelect={() => {
                      setOpen(false);
                      router.push(`/tools/${t.id}/`);
                    }}
                  >
                    <div className="flex min-w-0 flex-col">
                      <span className="flex items-center gap-2 font-medium">
                        {t.name}
                        {t.status !== "active" && (
                          <span className="text-xs font-normal text-muted-foreground group-data-selected/command-item:text-foreground">
                            ({STATUS_LABELS[t.status]})
                          </span>
                        )}
                      </span>
                      <span className="truncate text-xs text-muted-foreground group-data-selected/command-item:text-foreground">
                        {t.description}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            );
          })}
          <CommandSeparator />
          <CommandGroup heading="Jump to category">
            {CATEGORIES.map((c) => (
              <CommandItem key={c.slug} value={`jump ${c.label}`} onSelect={() => jump(c.slug)}>
                <Hash aria-hidden />
                {c.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
