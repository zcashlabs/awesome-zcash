import { Suspense } from "react";
import { ArrowDown, Plus } from "lucide-react";
import { Directory, DirectoryFromUrl, type DirectoryProps } from "@/components/directory/directory";
import { Button } from "@/components/ui/button";
import { addToolUrl, siteName, siteUrl } from "@/lib/site";
import { categoryCounts, clientTools, tagCounts, tools, usedCategoryCount } from "@/lib/tools";

export default function Home() {
  const props: DirectoryProps = {
    tools: clientTools(),
    topTags: tagCounts().slice(0, 24),
    categoryCounts: categoryCounts(),
  };
  const categoriesUsed = usedCategoryCount();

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
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <section aria-labelledby="hero-heading" className="py-12 sm:py-16">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
          <span aria-hidden className="size-2 rounded-full bg-primary" />
          {tools.length} tools in {categoriesUsed} categories
        </p>
        <h1 id="hero-heading" className="text-4xl font-bold tracking-tight sm:text-5xl">
          {siteName}
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Wallets, nodes, SDKs, explorers and dev tools for Zcash, in one directory.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="h-10 bg-primary px-4 text-primary-foreground hover:brightness-105">
            <a href="#directory">
              <ArrowDown aria-hidden />
              Browse tools
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-10 border-input px-4">
            <a href={addToolUrl} target="_blank" rel="noopener noreferrer">
              <Plus aria-hidden />
              Add a tool
            </a>
          </Button>
        </div>
      </section>

      <Suspense fallback={<Directory {...props} />}>
        <DirectoryFromUrl {...props} />
      </Suspense>

      <section aria-labelledby="submit-heading" className="mt-20 rounded-2xl border bg-muted/40 p-8 sm:p-10">
        <h2 id="submit-heading" className="text-2xl font-semibold tracking-tight">
          Add a tool
        </h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Send the official URL, at least one source link and a factual one-line description; token or
          coin launches are not listed.
        </p>
        <Button asChild className="mt-6 h-10 bg-primary px-4 text-primary-foreground hover:brightness-105">
          <a href={addToolUrl} target="_blank" rel="noopener noreferrer">
            <Plus aria-hidden />
            Open the submission form
          </a>
        </Button>
      </section>
    </div>
  );
}
