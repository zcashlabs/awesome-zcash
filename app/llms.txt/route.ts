import { CATEGORIES, STATUS_LABELS } from "@/lib/schema";
import { siteDescription, siteName, siteUrl, repoUrl } from "@/lib/site";
import { lastChecked, toolsByCategory, tools } from "@/lib/tools";

export const dynamic = "force-static";

export function GET() {
  const grouped = toolsByCategory();
  const lines: string[] = [
    `# ${siteName}`,
    "",
    `> ${siteDescription}`,
    "",
    `Site: ${siteUrl}/`,
    `Source: ${repoUrl}`,
    `Tools: ${tools.length}`,
    `Last checked: ${lastChecked()}`,
    "Format: name | url | category | status | description",
    "",
  ];
  for (const c of CATEGORIES) {
    const list = grouped[c.slug];
    if (!list.length) continue;
    lines.push(`## ${c.label}`, "");
    for (const t of list) {
      lines.push(`- ${t.name} | ${t.url} | ${c.label} | ${STATUS_LABELS[t.status]} | ${t.description}`);
    }
    lines.push("");
  }
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
