import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CATEGORIES, STATUSES, ToolsSchema } from "../lib/schema";

const file = join(__dirname, "..", "data", "tools.json");
const errors: string[] = [];
const warnings: string[] = [];

let raw: unknown;
try {
  raw = JSON.parse(readFileSync(file, "utf8"));
} catch (e) {
  console.error(`Could not read ${file}: ${(e as Error).message}`);
  process.exit(1);
}

const parsed = ToolsSchema.safeParse(raw);
if (!parsed.success) {
  for (const issue of parsed.error.issues) {
    const path = issue.path.join(".");
    const idx = typeof issue.path[0] === "number" ? issue.path[0] : -1;
    const id =
      idx >= 0 && Array.isArray(raw) && raw[idx] && typeof raw[idx] === "object"
        ? (raw[idx] as { id?: string }).id
        : undefined;
    errors.push(`schema: ${path}${id ? ` (${id})` : ""}: ${issue.message}`);
  }
  report();
}

const tools = parsed.data!;
const slugs = new Set<string>(CATEGORIES.map((c) => c.slug));
const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const seenIds = new Map<string, number>();
const seenUrls = new Map<string, string[]>();
for (const t of tools) {
  seenIds.set(t.id, (seenIds.get(t.id) ?? 0) + 1);
  const u = t.url.replace(/\/+$/, "").toLowerCase();
  seenUrls.set(u, [...(seenUrls.get(u) ?? []), t.id]);

  if (!slugs.has(t.category)) errors.push(`${t.id}: unknown category "${t.category}"`);
  if (t.description.length > 160)
    errors.push(`${t.id}: description is ${t.description.length} characters (max 160)`);
  for (const tag of t.tags)
    if (!kebab.test(tag)) errors.push(`${t.id}: tag "${tag}" is not lowercase kebab-case`);
  if ((t.status === "deprecated" || t.status === "eol") && !t.status_evidence.trim())
    errors.push(`${t.id}: status is ${t.status} but status_evidence is empty`);
}
for (const [id, n] of seenIds) if (n > 1) errors.push(`duplicate id "${id}" (${n} times)`);
for (const [u, ids] of seenUrls)
  if (ids.length > 1) warnings.push(`duplicate url ${u}: ${ids.join(", ")}`);

console.log(`Total: ${tools.length} tools`);
console.log("\nPer category:");
for (const c of CATEGORIES)
  console.log(`  ${c.slug.padEnd(20)} ${tools.filter((t) => t.category === c.slug).length}`);
console.log("\nPer status:");
for (const s of STATUSES)
  console.log(`  ${s.padEnd(20)} ${tools.filter((t) => t.status === s).length}`);
console.log(`\nUnverified: ${tools.filter((t) => !t.verified).length}`);

report();

function report(): never {
  if (warnings.length) {
    console.warn(`\n${warnings.length} warning(s):`);
    for (const w of warnings) console.warn(`  warn: ${w}`);
  }
  if (errors.length) {
    console.error(`\n${errors.length} error(s):`);
    for (const e of errors) console.error(`  error: ${e}`);
    process.exit(1);
  }
  console.log("\nOK: data/tools.json is valid.");
  process.exit(0);
}
