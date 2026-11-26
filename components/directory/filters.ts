import { CATEGORIES, STATUSES, type Category, type Status } from "@/lib/constants";
import { CATEGORY_LABEL } from "@/lib/categories";
import type { ClientTool } from "@/lib/tool-sort";

export interface Filters {
  q: string;
  category: Category | "all";
  tags: string[];
  statuses: Status[];
}

export const DEFAULT_FILTERS: Filters = { q: "", category: "all", tags: [], statuses: [...STATUSES] };

const CATEGORY_SET = new Set<string>(CATEGORIES.map((c) => c.slug));
const STATUS_SET = new Set<string>(STATUSES);

type Params = { get(name: string): string | null };

export function filtersFromParams(params: Params): Filters {
  const list = (v: string | null) =>
    (v ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  const cat = params.get("category");
  const statuses = list(params.get("status")).filter((s): s is Status => STATUS_SET.has(s));
  return {
    q: params.get("q") ?? "",
    category: cat && CATEGORY_SET.has(cat) ? (cat as Category) : "all",
    tags: [...new Set(list(params.get("tags")))],
    statuses: params.get("status") === null ? [...STATUSES] : STATUSES.filter((s) => statuses.includes(s)),
  };
}

export function filtersToSearch(f: Filters): string {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set("q", f.q.trim());
  if (f.category !== "all") p.set("category", f.category);
  if (f.tags.length) p.set("tags", f.tags.join(","));
  if (f.statuses.length !== STATUSES.length) p.set("status", f.statuses.join(","));
  const s = p.toString().replace(/%2C/g, ",");
  return s ? `?${s}` : "";
}

export function isDefault(f: Filters): boolean {
  return filtersToSearch(f) === "";
}

export function haystack(t: ClientTool): string {
  return [t.name, t.description, t.tags.join(" "), t.maintainer ?? "", CATEGORY_LABEL[t.category]]
    .join(" ")
    .toLowerCase();
}

export function applyFilters(tools: ClientTool[], hay: Map<string, string>, f: Filters): ClientTool[] {
  const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const statuses = new Set(f.statuses);
  return tools.filter(
    (t) =>
      (f.category === "all" || t.category === f.category) &&
      statuses.has(t.status) &&
      f.tags.every((tag) => t.tags.includes(tag)) &&
      terms.every((term) => hay.get(t.id)!.includes(term)),
  );
}
