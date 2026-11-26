import raw from "@/data/tools.json";
import {
  CATEGORIES,
  STATUSES,
  ToolsSchema,
  type Category,
  type Status,
  type Tool,
} from "@/lib/schema";

// Parsed at build time. A bad data file throws here and fails `npm run build`.
export const tools: Tool[] = ToolsSchema.parse(raw);

const STATUS_ORDER: Record<Status, number> = {
  active: 0,
  maintenance: 1,
  deprecated: 2,
  eol: 2,
};

export function compareTools(a: Pick<Tool, "status" | "name">, b: Pick<Tool, "status" | "name">) {
  return (
    STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
    a.name.localeCompare(b.name, "en", { sensitivity: "base" })
  );
}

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

export type ClientTool = Omit<Tool, "sources" | "notes" | "last_checked">;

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

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
