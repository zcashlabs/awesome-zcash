import raw from "../data/tools.json";
import {
  CATEGORIES,
  STATUSES,
  ToolsSchema,
  type Category,
  type Status,
  type Tool,
} from "./schema";
import { compareTools, type ClientTool } from "./tool-sort";

export { compareTools, type ClientTool };

// Parsed at build time. A bad data file throws here and fails `npm run build`.
export const tools: Tool[] = ToolsSchema.parse(raw);

export function getTool(id: string): Tool | undefined {
  return tools.find((t) => t.id === id);
}

export function toolsByCategory(): Record<Category, Tool[]> {
  const out = Object.fromEntries(CATEGORIES.map((c) => [c.slug, [] as Tool[]])) as Record<
    Category,
    Tool[]
  >;
  for (const t of tools) out[t.category].push(t);
  for (const list of Object.values(out)) list.sort(compareTools);
  return out;
}

export function categoryCounts(): Record<Category, number> {
  const out = Object.fromEntries(CATEGORIES.map((c) => [c.slug, 0])) as Record<Category, number>;
  for (const t of tools) out[t.category]++;
  return out;
}

export function statusCounts(): Record<Status, number> {
  const out = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<Status, number>;
  for (const t of tools) out[t.status]++;
  return out;
}

/** Tag counts sorted by count desc, then tag name. */
export function tagCounts(): { tag: string; count: number }[] {
  const m = new Map<string, number>();
  for (const t of tools) for (const tag of t.tags) m.set(tag, (m.get(tag) ?? 0) + 1);
  return [...m.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function usedCategoryCount(): number {
  return new Set(tools.map((t) => t.category)).size;
}

/** Latest last_checked date across the dataset. */
export function lastChecked(): string {
  return tools.reduce((max, t) => (t.last_checked > max ? t.last_checked : max), "");
}

/** Trimmed projection for client components. Drops sources, notes and last_checked. */
export function clientTools(): ClientTool[] {
  return tools.map((t) => ({
    id: t.id,
    name: t.name,
    url: t.url,
    repo: t.repo,
    category: t.category,
    tags: t.tags,
    description: t.description,
    maintainer: t.maintainer,
    license: t.license,
    status: t.status,
    status_evidence: t.status_evidence,
    platforms: t.platforms,
    verified: t.verified,
  }));
}

export { hostOf } from "./host";

export function activeCount(): number {
  return tools.filter((t) => t.status === "active").length;
}

/** Month and year of the newest last_checked date, for example "Nov 2026". */
export function lastCheckedLabel(): string {
  const d = lastChecked();
  if (!d) return "";
  return new Date(`${d}T00:00:00Z`).toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

export const FEATURED_IDS = ["zodl", "zebra", "zingo", "zechub"] as const;

/** Featured tools by id; ids missing from the data are skipped. */
export function featuredTools(): ClientTool[] {
  const all = clientTools();
  return FEATURED_IDS.map((id) => all.find((t) => t.id === id)).filter((t): t is ClientTool => !!t);
}
