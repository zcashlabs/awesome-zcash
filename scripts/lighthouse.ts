import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const root = join(__dirname, "..");
const PORT = 4174;
const URL = `http://localhost:${PORT}`;
const MIN_A11Y = 95;

function run(cmd: string, args: string[]): Promise<number> {
  return new Promise((resolve) => {
    const p = spawn(cmd, args, { cwd: root, stdio: "inherit" });
    p.on("exit", (code) => resolve(code ?? 1));
  });
}

async function waitFor(url: string, ms = 30_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Server at ${url} did not start`);
}

async function main() {
  mkdirSync(join(root, "reports"), { recursive: true });
  const server: ChildProcess = spawn("npx", ["serve", "out", "-l", String(PORT)], {
    cwd: root,
    stdio: "ignore",
  });
  let exitCode = 1;
  try {
    await waitFor(URL);
    // Use an installed Chrome when CHROME_PATH is set; otherwise Playwright's Chromium.
    process.env.CHROME_PATH ||= chromium.executablePath();
    const code = await run("npx", [
      "lighthouse",
      URL,
      "--only-categories=accessibility,seo,best-practices",
      "--chrome-flags=--headless=new",
      "--output=json",
      "--output-path=reports/lighthouse.json",
      "--quiet",
    ]);
    if (code !== 0) throw new Error(`lighthouse exited with ${code}`);

    const report = JSON.parse(readFileSync(join(root, "reports", "lighthouse.json"), "utf8"));
    const scores: Record<string, number> = {};
    for (const [key, cat] of Object.entries<{ score: number | null }>(report.categories)) {
      scores[key] = Math.round((cat.score ?? 0) * 100);
    }
    console.log("\nLighthouse scores:");
    for (const [k, v] of Object.entries(scores)) console.log(`  ${k.padEnd(16)} ${v}`);

    const failing = Object.values<{ score: number | null; title: string }>(report.audits)
      .filter((a) => a.score !== null && a.score < 1)
      .map((a) => a.title);
    if (failing.length) console.log(`\nAudits below full marks:\n  ${failing.slice(0, 20).join("\n  ")}`);

    exitCode = scores.accessibility >= MIN_A11Y ? 0 : 1;
    if (exitCode) console.error(`\nAccessibility ${scores.accessibility} is below ${MIN_A11Y}.`);
  } catch (e) {
    console.error((e as Error).message);
  } finally {
    server.kill();
  }
  process.exit(exitCode);
}

main();
