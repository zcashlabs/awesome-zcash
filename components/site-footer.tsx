import { repoUrl } from "@/lib/site";
import { lastChecked, tools } from "@/lib/tools";

export function SiteFooter() {
  const all = [...tools].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
  return (
    <footer className="mt-16 border-t bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            Inspired by{" "}
            <a href="https://eth.sh" className="text-brand-text underline underline-offset-4" target="_blank" rel="noopener noreferrer">
              ETH.sh
            </a>
            . Source on{" "}
            <a href={repoUrl} className="text-brand-text underline underline-offset-4" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            .
          </p>
          <p>
            Data last checked <time dateTime={lastChecked()}>{lastChecked()}</time>.
          </p>
        </div>
        <h2 className="mt-8 text-sm font-semibold">All tools</h2>
        <ul className="mt-3 columns-2 gap-6 text-sm sm:columns-3 md:columns-4 lg:columns-6">
          {all.map((t) => (
            <li key={t.id} className="break-inside-avoid py-0.5">
              <a
                href={t.url}
                className="text-muted-foreground hover:text-foreground hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
