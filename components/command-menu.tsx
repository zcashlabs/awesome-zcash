"use client";

import { useRouter, usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Search } from "lucide-react";
import { CATEGORY_ICON } from "@/components/category-icons";
import { Kbd, StatusDot, ToolTile } from "@/components/site-bits";
import {
  Command,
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

/**
 * Every search term must appear in the name or the extra text.
 * Returns 0 for no match; higher scores rank first (name prefix, then name, then elsewhere).
 */
function score(name: string, extra: string, terms: string[]) {
  if (!terms.length) return 1;
  const n = name.toLowerCase();
  const all = `${n} ${extra.toLowerCase()}`;
  if (!terms.every((t) => all.includes(t))) return 0;
  if (n.startsWith(terms.join(" "))) return 3;
  if (terms.every((t) => n.includes(t))) return 2;
  return 1;
}

function JumpIcon({ slug }: { slug: Category }) {
  const Icon = CATEGORY_ICON[slug];
  return <Icon className="text-muted-foreground" aria-hidden />;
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
  const [search, setSearch] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const isMac = useSyncExternalStore(subscribeNoop, getIsMac, () => true);

  const setOpenAndReset = useCallback((o: boolean) => {
    setOpen(o);
    if (!o) setSearch("");
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
        setSearch("");
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const { groups, jumpTargets } = useMemo(() => {
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
    const groups = CATEGORIES.map((c) => {
      const scored = tools
        .filter((t) => t.category === c.slug)
        .map((t) => ({ t, s: score(t.name, `${t.id} ${c.label} ${t.description}`, terms) }))
        .filter((x) => x.s > 0);
      // Keep the data order when not searching; otherwise best matches first.
      if (terms.length) scored.sort((a, b) => b.s - a.s);
      return { ...c, items: scored.map((x) => x.t), best: Math.max(0, ...scored.map((x) => x.s)) };
    }).filter((g) => g.items.length > 0);
    if (terms.length) groups.sort((a, b) => b.best - a.best);
    const jumpTargets = CATEGORIES.filter((c) => score(c.label, "jump to category", terms) > 0);
    return { groups, jumpTargets };
  }, [search, tools]);

  const openTool = (id: string) => {
    setOpenAndReset(false);
    router.push(`/tools/${id}/`);
  };

  const jump = (slug: string) => {
    setOpenAndReset(false);
    if (pathname === "/") {
      // Let the dialog close and restore focus first, then move to the section.
      setTimeout(() => {
        if (!scrollToCategory(slug)) window.dispatchEvent(new CustomEvent(JUMP_EVENT, { detail: slug }));
      }, 0);
    } else {
      router.push(`/#${slug}`);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search tools"
        aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}
        className="flex h-9 items-center gap-2 rounded-lg border bg-surface/60 pr-1.5 pl-3 text-sm text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground sm:w-56"
      >
        <Search className="size-4" aria-hidden />
        <span className="hidden flex-1 text-left sm:inline">Search tools</span>
        <Kbd className="hidden sm:inline-flex">{isMac ? "⌘K" : "Ctrl K"}</Kbd>
      </button>
      <CommandDialog
        open={open}
        onOpenChange={setOpenAndReset}
        title="Search Zcash tools"
        description="Type to find a tool, then press Enter to open its page."
      >
        <Command shouldFilter={false}>
          <CommandInput
            className="h-10 focus-visible:outline-offset-[-2px]!"
            value={search}
            onValueChange={setSearch}
            placeholder="Search tools and categories"
            aria-label="Search tools and categories"
          />
          <CommandList className="max-h-[60vh]">
            <CommandEmpty>No tools found.</CommandEmpty>
            {groups.map((g) => (
              <CommandGroup key={g.slug} heading={g.label}>
                {g.items.map((t) => (
                  <CommandItem key={t.id} value={t.id} onSelect={() => openTool(t.id)} className="gap-3">
                    <ToolTile name={t.name} category={t.category} size="sm" />
                    <span className="flex-1 truncate">{t.name}</span>
                    <StatusDot status={t.status} />
                    {t.status !== "active" && <span className="sr-only">{STATUS_LABELS[t.status]}</span>}
                    <span className="hidden font-mono text-[11px] text-muted-foreground group-data-selected/command-item:text-foreground sm:inline">
                      {g.label}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
            {jumpTargets.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="Jump to category">
                  {jumpTargets.map((c) => (
                    <CommandItem key={c.slug} value={`jump-${c.slug}`} onSelect={() => jump(c.slug)} className="gap-3">
                      <JumpIcon slug={c.slug} />
                      {c.label}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
