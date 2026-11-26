import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ToolsSchema } from "../lib/schema";

type Field = "url" | "repo" | "sources";
type Outcome = "ok" | "blocked" | "broken" | "error";
interface Result {
  url: string;
  refs: { id: string; field: Field }[];
  outcome: Outcome;
  status: number | null;
  method: "HEAD" | "GET" | null;
  finalUrl: string | null;
  error: string | null;
}

const TIMEOUT_MS = 20_000;
const CONCURRENCY = 8;
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const HEADERS = {
  "User-Agent": UA,
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
};
const BLOCKED = new Set([401, 403, 429]);
const BROKEN = new Set([404, 410]);
// DNS failures and timeouts count as broken. Other network errors and 5xx are reported but do not fail.
const BROKEN_ERRORS = new Set([
  "timeout",
  "ENOTFOUND",
  "EAI_AGAIN",
  "ETIMEDOUT",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_BODY_TIMEOUT",
]);

const root = join(__dirname, "..");
const tools = ToolsSchema.parse(JSON.parse(readFileSync(join(root, "data", "tools.json"), "utf8")));

function isSkipped(u: string) {
  try {
    const h = new URL(u).hostname.replace(/^www\./, "");
    return h === "x.com" || h === "twitter.com";
  } catch {
    return false;
  }
}

const byUrl = new Map<string, { id: string; field: Field }[]>();
let skipped = 0;
function add(u: string | null, id: string, field: Field) {
  if (!u) return;
  if (isSkipped(u)) {
    skipped++;
    return;
  }
  byUrl.set(u, [...(byUrl.get(u) ?? []), { id, field }]);
}
for (const t of tools) {
  add(t.url, t.id, "url");
  add(t.repo, t.id, "repo");
  for (const s of t.sources) add(s, t.id, "sources");
}

async function request(url: string, method: "HEAD" | "GET") {
  const res = await fetch(url, {
    method,
    redirect: "follow",
    headers: HEADERS,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // Release the body so sockets are freed.
  await res.body?.cancel().catch(() => {});
  return res;
}

function describe(e: unknown): string {
  const err = e as { name?: string; message?: string; cause?: { code?: string; message?: string } };
  if (err?.name === "TimeoutError" || err?.name === "AbortError") return "timeout";
  return err?.cause?.code ?? err?.cause?.message ?? err?.message ?? String(e);
}

async function check(url: string): Promise<Omit<Result, "refs">> {
  let headStatus: number | null = null;
  try {
    const r = await request(url, "HEAD");
    headStatus = r.status;
    if (r.ok) return { url, outcome: "ok", status: r.status, method: "HEAD", finalUrl: r.url, error: null };
  } catch {
    // fall back to GET
  }
  try {
    const r = await request(url, "GET");
    const outcome: Outcome = r.ok
      ? "ok"
      : BLOCKED.has(r.status)
        ? "blocked"
        : BROKEN.has(r.status)
          ? "broken"
          : "error";
    return { url, outcome, status: r.status, method: "GET", finalUrl: r.url, error: null };
  } catch (e) {
    const msg = describe(e);
    const dnsOrTimeout = BROKEN_ERRORS.has(msg);
    return {
      url,
      outcome: dnsOrTimeout ? "broken" : "error",
      status: headStatus,
      method: "GET",
      finalUrl: null,
      error: msg,
    };
  }
}

async function main() {
  const urls = [...byUrl.keys()];
  const results: Result[] = [];
  let next = 0;
  let done = 0;
  async function worker() {
    while (next < urls.length) {
      const u = urls[next++];
      const r = await check(u);
      results.push({ ...r, refs: byUrl.get(u)! });
      done++;
      if (done % 25 === 0 || done === urls.length) process.stdout.write(`  checked ${done}/${urls.length}\n`);
    }
  }
  console.log(`Checking ${urls.length} unique URLs (${skipped} x.com references skipped)...`);
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  results.sort((a, b) => a.url.localeCompare(b.url));

  const count = (o: Outcome) => results.filter((r) => r.outcome === o);
  const broken = count("broken");
  const blocked = count("blocked");
  const other = count("error");
  const summary = {
    checked: results.length,
    skipped_x_com: skipped,
    ok: count("ok").length,
    blocked: blocked.length,
    broken: broken.length,
    other_errors: other.length,
  };

  mkdirSync(join(root, "reports"), { recursive: true });
  writeFileSync(
    join(root, "reports", "link-check.json"),
    JSON.stringify({ generated_at: new Date().toISOString(), summary, results }, null, 2) + "\n",
  );

  const fmt = (r: Result) =>
    `  ${r.status ?? r.error} ${r.url}  [${r.refs.map((x) => `${x.id}:${x.field}`).join(", ")}]`;
  console.log("\nSummary:", summary);
  if (blocked.length) console.log(`\nBlocked but alive (${blocked.length}):\n${blocked.map(fmt).join("\n")}`);
  if (other.length) console.log(`\nOther non-OK responses (${other.length}):\n${other.map(fmt).join("\n")}`);
  if (broken.length) console.log(`\nBroken (${broken.length}):\n${broken.map(fmt).join("\n")}`);
  console.log("\nWrote reports/link-check.json");
  process.exit(broken.length ? 1 : 0);
}

main();
