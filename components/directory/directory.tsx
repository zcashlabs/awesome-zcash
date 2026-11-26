"use client";

import { useDeferredValue, useEffect, useMemo, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RotateCcw, Search, SearchX, X } from "lucide-react";
import { CATEGORY_ICON } from "@/components/category-icons";
import { JUMP_EVENT, scrollToCategory } from "@/components/command-menu";
import { ToolCard } from "@/components/tool-card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CATEGORIES, STATUSES, STATUS_LABELS, type Category, type Status } from "@/lib/constants";
import { compareTools, type ClientTool } from "@/lib/tool-sort";
import { cn } from "@/lib/utils";
import { useFilters } from "./filters-context";
import { applyFilters, DEFAULT_FILTERS, haystack, isDefault, type Filters } from "./filters";

export interface DirectoryProps {
  tools: ClientTool[];
  topTags: { tag: string; count: number }[];
  categoryCounts: Record<Category, number>;
}

type StatusChoice = Status | "all";

/** The status filter is stored as a list (?status=a,b); the toggle shows one choice or All. */
function statusChoice(statuses: Status[]): StatusChoice | "" {
  if (statuses.length === STATUSES.length) return "all";
  if (statuses.length === 1) return statuses[0];
  return "";
}

const chip =
  "shrink-0 rounded-full border px-3 py-1 text-xs transition-colors text-muted-foreground hover:text-foreground aria-pressed:border-transparent aria-pressed:bg-primary aria-pressed:text-primary-foreground";

export function Directory({ tools, topTags, categoryCounts }: DirectoryProps) {
  const { filters, setFilters, update, reset } = useFilters();
  const reduce = useReducedMotion();
  const deferredQ = useDeferredValue(filters.q);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const pendingJump = useRef<string | null>(null);

  const hay = useMemo(() => new Map(tools.map((t) => [t.id, haystack(t)])), [tools]);
  const visible = useMemo(
    () => applyFilters(tools, hay, { ...filters, q: deferredQ }),
    [tools, hay, filters, deferredQ],
  );
  const groups = useMemo(
    () =>
      CATEGORIES.map((c) => ({
        ...c,
        tools: visible.filter((t) => t.category === c.slug).sort(compareTools),
      })).filter((g) => g.tools.length > 0),
    [visible],
  );

  // Anchor jumps land below the header and the sticky toolbar.
  useEffect(() => {
    const el = toolbarRef.current;
    if (!el) return;
    const set = () =>
      document.documentElement.style.setProperty("--sticky-offset", `${64 + el.offsetHeight + 16}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // "Jump to category" from the command palette when the section is filtered out.
  useEffect(() => {
    const onJump = (e: Event) => {
      pendingJump.current = (e as CustomEvent<string>).detail;
      setFilters({ ...DEFAULT_FILTERS });
    };
    window.addEventListener(JUMP_EVENT, onJump);
    return () => window.removeEventListener(JUMP_EVENT, onJump);
  }, [setFilters]);
  useEffect(() => {
    if (pendingJump.current && scrollToCategory(pendingJump.current)) pendingJump.current = null;
  }, [groups]);

  const setCategory = (category: Filters["category"]) => update({ category });
  const setStatus = (v: string) => {
    if (!v) return;
    update({ statuses: v === "all" ? [...STATUSES] : [v as Status] });
  };
  const toggleTag = (tag: string) =>
    setFilters((f) => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
    }));

  const status = statusChoice(filters.statuses);
  const statusText =
    status === "all" ? "All" : status ? STATUS_LABELS[status] : filters.statuses.map((s) => STATUS_LABELS[s]).join(", ") || "None";
  const dirty = !isDefault(filters);

  const catList: { slug: Category | "all"; label: string; count: number }[] = [
    { slug: "all", label: "All", count: tools.length },
    ...CATEGORIES.map((c) => ({ slug: c.slug, label: c.label, count: categoryCounts[c.slug] })),
  ];
  // Selected tags outside the top list still need a chip so they can be cleared.
  const tagChips = [
    ...topTags,
    ...filters.tags
      .filter((t) => !topTags.some((x) => x.tag === t))
      .map((tag) => ({ tag, count: tools.filter((t) => t.tags.includes(tag)).length })),
  ];

  return (
    <section id="tools" aria-labelledby="directory-heading" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
      <h2 id="directory-heading" className="sr-only">
        Directory
      </h2>
      <div id="categories" className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-20" aria-labelledby="sidebar-heading">
            <h2 id="sidebar-heading" className="mb-2 px-3 font-mono text-xs tracking-wider text-muted-foreground uppercase">
              Categories
            </h2>
            <ul className="space-y-0.5">
              {catList.map((c) => {
                const Icon = CATEGORY_ICON[c.slug];
                const active = filters.category === c.slug;
                return (
                  <li key={c.slug}>
                    <button
                      type="button"
                      onClick={() => setCategory(c.slug)}
                      aria-pressed={active}
                      className={cn(
                        "relative flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm transition-colors",
                        active ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                      )}
                    >
                      {active && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-zec" aria-hidden />}
                      <Icon className={cn("size-4", active && "text-zec-text")} aria-hidden />
                      <span className="flex-1 text-left">{c.label}</span>
                      <span className="font-mono text-xs text-muted-foreground">{c.count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0">
          <div ref={toolbarRef} className="glass sticky top-16 z-30 rounded-xl border p-3 shadow-card">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-48 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  type="search"
                  value={filters.q}
                  onChange={(e) => update({ q: e.target.value })}
                  placeholder="Filter by name, tag or maintainer"
                  aria-label="Filter tools"
                  className="h-9 bg-surface pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden"
                />
                {filters.q && (
                  <button
                    type="button"
                    onClick={() => update({ q: "" })}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                )}
              </div>
              <ToggleGroup
                type="single"
                value={status}
                onValueChange={setStatus}
                aria-label="Status"
                spacing={0}
                className="hidden rounded-lg border bg-surface p-0.5 md:flex"
              >
                {(["all", ...STATUSES] as const).map((s) => (
                  <ToggleGroupItem
                    key={s}
                    value={s}
                    size="sm"
                    className="h-7 rounded-md! px-2.5 text-xs text-muted-foreground data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                  >
                    {s === "all" ? "All" : STATUS_LABELS[s]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 border-input md:hidden" aria-label={`Status: ${statusText}`}>
                    Status: {statusText}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Status</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuRadioGroup value={status} onValueChange={setStatus}>
                    <DropdownMenuRadioItem value="all">All</DropdownMenuRadioItem>
                    {STATUSES.map((s) => (
                      <DropdownMenuRadioItem key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              <p role="status" aria-live="polite" className="font-mono text-xs text-muted-foreground">
                {visible.length} shown
              </p>
              <Button variant="ghost" size="sm" className="h-9" onClick={reset} disabled={!dirty}>
                <RotateCcw className="size-3.5" aria-hidden />
                Reset
              </Button>
            </div>

            <div role="group" aria-label="Categories" className="no-scrollbar -mx-3 mt-3 flex gap-1.5 overflow-x-auto px-3 lg:hidden">
              {catList.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setCategory(c.slug)}
                  aria-pressed={filters.category === c.slug}
                  className={chip}
                >
                  {c.label} <span className="font-mono opacity-80">{c.count}</span>
                </button>
              ))}
            </div>

            <div role="group" aria-label="Tags" className="no-scrollbar -mx-3 mt-2 flex gap-1.5 overflow-x-auto px-3">
              {tagChips.map(({ tag, count }) => (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={filters.tags.includes(tag)}
                  onClick={() => toggleTag(tag)}
                  className="shrink-0 rounded border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground aria-pressed:border-transparent aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                  {tag} <span className="opacity-80">{count}</span>
                </button>
              ))}
            </div>
          </div>

          {groups.length === 0 ? (
            <div className="mt-10 flex flex-col items-center rounded-xl border border-dashed px-6 py-16 text-center">
              <SearchX className="size-8 text-muted-foreground" aria-hidden />
              <p className="mt-3 text-sm text-muted-foreground">No tools match. Try a broader search or reset filters.</p>
              <Button variant="outline" size="sm" className="mt-4 border-input" onClick={reset}>
                Reset filters
              </Button>
            </div>
          ) : (
            groups.map((g) => {
              const Icon = CATEGORY_ICON[g.slug];
              return (
                <section key={g.slug} id={g.slug} aria-labelledby={`${g.slug}-heading`} className="pt-10">
                  <h2
                    id={`${g.slug}-heading`}
                    tabIndex={-1}
                    className="mb-4 flex items-center gap-2 text-sm font-semibold focus:outline-none"
                  >
                    <Icon className="size-4 text-muted-foreground" aria-hidden />
                    <a href={`#${g.slug}`} className="rounded-sm hover:underline underline-offset-4">
                      {g.label}
                    </a>
                    <span className="font-mono text-xs font-normal text-muted-foreground">{g.tools.length}</span>
                  </h2>
                  <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <AnimatePresence initial={false} mode="popLayout">
                      {g.tools.map((t) => (
                        <motion.li
                          key={t.id}
                          layout={!reduce}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: reduce ? 0 : 0.2 }}
                        >
                          <ToolCard tool={t} />
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </section>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
