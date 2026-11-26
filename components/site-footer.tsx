import Link from "next/link";
import { LogoMark } from "@/components/site-bits";
import { Separator } from "@/components/ui/separator";
import { addToolUrl, repoUrl, siteName } from "@/lib/site";
import { lastChecked, tools } from "@/lib/tools";

const linkClass = "text-muted-foreground transition-colors hover:text-foreground";

export function SiteFooter() {
  const all = [...tools].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
  return (
    <footer className="mt-24 border-t">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div className="max-w-sm">
            <p className="flex items-center gap-2.5 font-semibold">
              <LogoMark />
              {siteName}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              A community directory of Zcash wallets, nodes, SDKs, explorers and developer tools. Data lives in the
              awesome-zcash repository and was last checked{" "}
              <time dateTime={lastChecked()} className="font-mono">
                {lastChecked()}
              </time>
              .
            </p>
          </div>
          <nav aria-label="Footer" className="flex gap-6 text-sm">
            <a href={repoUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
              GitHub
            </a>
            <a href={addToolUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Add a tool
            </a>
            <a href="/llms.txt" className={linkClass}>
              llms.txt
            </a>
          </nav>
        </div>
        <Separator className="my-8" />
        <h2 className="font-mono text-xs tracking-wider text-muted-foreground uppercase">All tools</h2>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
          {all.map((t) => (
            <li key={t.id}>
              <Link href={`/tools/${t.id}/`} prefetch={false} className={linkClass}>
                {t.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
