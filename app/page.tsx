import { Plus } from "lucide-react";
import { Directory, type DirectoryProps } from "@/components/directory/directory";
import { FiltersProvider } from "@/components/directory/filters-context";
import { Hero } from "@/components/home/hero";
import { StatStrip } from "@/components/home/stat-strip";
import { ToolCard } from "@/components/tool-card";
import { Button } from "@/components/ui/button";
import { addToolUrl, repoUrl, siteName, siteUrl } from "@/lib/site";
import {
  activeCount,
  categoryCounts,
  clientTools,
  featuredTools,
  lastCheckedLabel,
  tagCounts,
  tools,
  usedCategoryCount,
} from "@/lib/tools";

export default function Home() {
  const props: DirectoryProps = {
    tools: clientTools(),
    topTags: tagCounts().slice(0, 24),
    categoryCounts: categoryCounts(),
  };
  const featured = featuredTools();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: siteName,
    numberOfItems: tools.length,
    itemListElement: tools.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      url: `${siteUrl}/tools/${t.id}/`,
    })),
  };

  return (
    <FiltersProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Hero toolCount={tools.length} updatedLabel={lastCheckedLabel()} addToolUrl={addToolUrl} />

      <StatStrip
        tools={tools.length}
        categories={usedCategoryCount()}
        active={activeCount()}
        repoUrl={repoUrl}
      />

      {featured.length > 0 && (
        <section aria-labelledby="featured-heading" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
          <div className="mb-5">
            <h2 id="featured-heading" className="text-2xl font-semibold tracking-tight">
              Start here
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">Widely used tools across wallets, nodes and docs.</p>
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((t) => (
              <li key={t.id}>
                <ToolCard tool={t} featured />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Directory {...props} />

      <section
        aria-labelledby="submit-heading"
        className="relative mx-auto mt-24 max-w-7xl overflow-hidden px-4 sm:px-6"
      >
        <div className="gradient-border relative overflow-hidden rounded-2xl border bg-card p-8 shadow-card sm:p-10">
          <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative">
            <h2 id="submit-heading" className="text-2xl font-semibold tracking-tight">
              Add a tool
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Send the official URL, at least one source link and a factual one-line description; token or
              coin launches are not listed.
            </p>
            <Button asChild variant="zec" className="mt-6 h-10 px-5">
              <a href={addToolUrl} target="_blank" rel="noopener noreferrer">
                <Plus aria-hidden />
                Open the submission form
              </a>
            </Button>
          </div>
        </div>
      </section>
    </FiltersProvider>
  );
}
