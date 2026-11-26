"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ListFilter, RotateCcw, Search } from "lucide-react";
import { JUMP_EVENT, scrollToCategory } from "@/components/command-menu";
import { ToolCard } from "@/components/tool-card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { compareTools, type ClientTool } from "@/lib/tool-sort";
import { CATEGORIES, STATUSES, STATUS_LABELS, type Category, type Status } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  applyFilters,
  DEFAULT_FILTERS,
  filtersFromParams,
  filtersToSearch,
  haystack,
  isDefault,
  type Filters,
} from "./filters";

export interface DirectoryProps {
  tools: ClientTool[];
  topTags: { tag: string; count: number }[];
  categoryCounts: Record<Category, number>;
}

/** Reads filters from the URL. Must be rendered inside <Suspense>. */
export function DirectoryFromUrl(props: DirectoryProps) {
  const params = useSearchParams();
  // Only the first value matters: afterwards the directory owns the state and writes the URL.
  const [initial] = useState(() => filtersFromParams(params));
  return <Directory {...props} initial={initial} syncUrl />;
}

const chipClass =
  "h-8 shrink-0 rounded-full border border-input bg-background px-3 text-sm font-medium hover:bg-muted data-[state=on]:border-transparent data-[state=on]:bg-primary data-[state=on]:text-primary-foreground aria-pressed:border-transparent aria-pressed:bg-primary aria-pressed:text-primary-foreground";

export function Directory({
  tools,
  topTags,
  categoryCounts,
  initial = DEFAULT_FILTERS,
  syncUrl = false,
}: DirectoryProps & { initial?: Filters; syncUrl?: boolean }) {
  const [filters, setFilters] = useState<Filters>(initial);
  const pendingJump = useRef<string | null>(null);
  const deferredQ = useDeferredValue(filters.q);
  const controlsRef = useRef<HTMLDivElement>(null);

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

  // Keep the URL in sync so filtered views can be shared.
  useEffect(() => {
    if (!syncUrl) return;
    const next = `${location.pathname}${filtersToSearch(filters)}${location.hash}`;
    if (next !== `${location.pathname}${location.search}${location.hash}`) {
      window.history.replaceState(null, "", next);
    }
  }, [filters, syncUrl]);

  // Expose the sticky controls height so anchor jumps land below them.
  useEffect(() => {
    const el = controlsRef.current;
    if (!el) return;
    const update = () =>
      document.documentElement.style.setProperty("--sticky-offset", `${56 + el.offsetHeight + 12}px`);
    update();
    const ro = new ResizeObserver(update);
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
  }, []);
  useEffect(() => {
    if (pendingJump.current && scrollToCategory(pendingJump.current)) pendingJump.current = null;
  }, [groups]);

  const update = useCallback((patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch })), []);
  const toggleTag = (tag: string) =>
    setFilters((f) => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
    }));
  const toggleStatus = (s: Status, on: boolean) =>
    setFilters((f) => ({
      ...f,
      statuses: STATUSES.filter((x) => (x === s ? on : f.statuses.includes(x))),
    }));

  const statusSummary =
    filters.statuses.length === STATUSES.length
      ? "All statuses"
      : filters.statuses.length === 0
        ? "No statuses"
        : filters.statuses.map((s) => STATUS_LABELS[s]).join(", ");

  // Tags that are selected but not in the top list still need a chip to unselect them.
  const tagChips = [
    ...topTags,
    ...filters.tags
      .filter((t) => !topTags.some((x) => x.tag === t))
      .map((tag) => ({ tag, count: tools.filter((t) => t.tags.includes(tag)).length })),
  ];

  return (
    <section id="directory" aria-labelledby="directory-heading" className="scroll-mt-16">
      <h2 id="directory-heading" className="sr-only">
        Directory
      </h2>
      <div
        ref={controlsRef}
        className="sticky top-14 z-30 -mx-4 border-b bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/85 sm:-mx-6 sm:px-6"
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 basis-60">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              type="search"
              value={filters.q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="Search tools, tags, maintainers"
              aria-label="Search tools, tags, maintainers"
              className="h-9 pl-8"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="h-9 border-input" aria-label={`Status filter: ${statusSummary}`}>
                <ListFilter aria-hidden />
                Status
                {filters.statuses.length !== STATUSES.length && (
                  <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
                    {filters.statuses.length}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel>Show status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {STATUSES.map((s) => (
                <DropdownMenuCheckboxItem
                  key={s}
                  checked={filters.statuses.includes(s)}
                  onCheckedChange={(on) => toggleStatus(s, on === true)}
                  onSelect={(e) => e.preventDefault()}
                >
                  {STATUS_LABELS[s]}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="ghost"
            className="h-9"
            onClick={() => setFilters(DEFAULT_FILTERS)}
            disabled={isDefault(filters)}
          >
            <RotateCcw aria-hidden />
            Reset filters
          </Button>
        </div>

        <div className="scroll-row mt-2 overflow-x-auto pb-1 lg:overflow-visible">
          <ToggleGroup
            type="single"
            aria-label="Category"
            value={filters.category}
            onValueChange={(v) => update({ category: (v || "all") as Filters["category"] })}
            spacing={1}
            className="w-max lg:w-auto lg:flex-wrap"
          >
            <ToggleGroupItem value="all" className={chipClass}>
              All <span className="tabular-nums opacity-80">{tools.length}</span>
            </ToggleGroupItem>
            {CATEGORIES.map((c) => (
              <ToggleGroupItem key={c.slug} value={c.slug} className={chipClass}>
                {c.label} <span className="tabular-nums opacity-80">{categoryCounts[c.slug]}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div role="group" aria-label="Tags" className="scroll-row mt-1 flex w-full gap-1.5 overflow-x-auto pb-1">
          {tagChips.map(({ tag, count }) => (
            <button
              key={tag}
              type="button"
              aria-pressed={filters.tags.includes(tag)}
              onClick={() => toggleTag(tag)}
              className={cn(chipClass, "inline-flex h-7 items-center gap-1 px-2.5 font-mono text-xs")}
            >
              {tag}
              <span className="tabular-nums opacity-80">{count}</span>
            </button>
          ))}
        </div>

        <p role="status" aria-live="polite" className="mt-1 text-sm text-muted-foreground">
          {visible.length} of {tools.length} shown
        </p>
      </div>

      {groups.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-muted-foreground">No tools match. Try a broader search or reset the filters.</p>
          <Button variant="outline" className="mt-4" onClick={() => setFilters(DEFAULT_FILTERS)}>
            Reset filters
          </Button>
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.slug} id={g.slug} aria-labelledby={`${g.slug}-heading`} className="pt-10">
            <h2
              id={`${g.slug}-heading`}
              tabIndex={-1}
              className="mb-4 flex items-baseline gap-2 text-xl font-semibold tracking-tight focus:outline-none"
            >
              <a href={`#${g.slug}`} className="rounded-sm hover:underline underline-offset-4">
                {g.label}
              </a>
              <span className="text-sm font-normal text-muted-foreground">{g.tools.length}</span>
            </h2>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.tools.map((t) => (
                <li key={t.id}>
                  <ToolCard tool={t} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </section>
  );
}
