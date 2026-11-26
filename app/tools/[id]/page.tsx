import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Code2, ExternalLink } from "lucide-react";
import { Favicon } from "@/components/favicon";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABEL } from "@/lib/categories";
import { hostOf, sameUrl } from "@/lib/host";
import { siteName } from "@/lib/site";
import { getTool, tools } from "@/lib/tools";

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/tools/[id]">): Promise<Metadata> {
  const { id } = await params;
  const tool = getTool(id);
  if (!tool) return {};
  const title = `${tool.name}: ${CATEGORY_LABEL[tool.category]}`;
  return {
    title,
    description: tool.description,
    alternates: { canonical: `/tools/${tool.id}/` },
    openGraph: {
      title,
      description: tool.description,
      url: `/tools/${tool.id}/`,
      type: "article",
      siteName,
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: `${siteName}: a directory of Zcash tools` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: tool.description,
      images: ["/twitter-image.png"],
    },
  };
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b py-3 sm:grid-cols-[12rem_1fr] sm:gap-4">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-sm break-words">{children}</dd>
    </div>
  );
}

const linkClass = "text-zec-text underline underline-offset-4 break-all";
const none = <span className="text-muted-foreground">Not listed</span>;

export default async function ToolPage({ params }: PageProps<"/tools/[id]">) {
  const { id } = await params;
  const tool = getTool(id);
  if (!tool) notFound();
  const showSource = tool.repo && !sameUrl(tool.repo, tool.url);

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb">
        <Link
          href={`/#${tool.category}`}
          className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to all tools
        </Link>
      </nav>

      <header className="mt-6 flex items-start gap-4">
        <Favicon url={tool.url} className="size-12" />
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight">{tool.name}</h1>
          <p className="mt-1 text-muted-foreground">
            {CATEGORY_LABEL[tool.category]}
            {tool.maintainer && (
              <>
                <span aria-hidden> · </span>
                {tool.maintainer}
              </>
            )}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={tool.status} />
            {!tool.verified && (
              <span className="inline-flex h-5 items-center rounded-full border border-dashed border-input px-2 text-xs font-medium text-muted-foreground">
                Unverified: based on one listing. Check before relying on it.
              </span>
            )}
          </div>
        </div>
      </header>

      <p className="mt-6 text-lg leading-relaxed">{tool.description}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild className="h-10 bg-primary px-4 text-primary-foreground hover:brightness-105">
          <a href={tool.url} target="_blank" rel="noopener noreferrer">
            <ExternalLink aria-hidden />
            Website
          </a>
        </Button>
        {showSource && (
          <Button asChild variant="outline" className="h-10 border-input px-4">
            <a href={tool.repo!} target="_blank" rel="noopener noreferrer">
              <Code2 aria-hidden />
              Source
            </a>
          </Button>
        )}
      </div>

      <h2 className="mt-10 text-lg font-semibold">Details</h2>
      <dl className="mt-2 border-t">
        <Field label="Website">
          <a href={tool.url} className={linkClass} target="_blank" rel="noopener noreferrer">
            {hostOf(tool.url)}
          </a>
        </Field>
        <Field label="Source repository">
          {tool.repo ? (
            <a href={tool.repo} className={linkClass} target="_blank" rel="noopener noreferrer">
              {tool.repo.replace(/^https:\/\//, "")}
            </a>
          ) : (
            none
          )}
        </Field>
        <Field label="Category">
          <Link href={`/?category=${tool.category}`} className={linkClass}>
            {CATEGORY_LABEL[tool.category]}
          </Link>
        </Field>
        <Field label="Maintainer">{tool.maintainer ?? none}</Field>
        <Field label="License">{tool.license ?? none}</Field>
        <Field label="Status">
          <StatusBadge status={tool.status} />
        </Field>
        <Field label="Status evidence">{tool.status_evidence || none}</Field>
        <Field label="Platforms">{tool.platforms.length ? tool.platforms.join(", ") : none}</Field>
        <Field label="Tags">
          {tool.tags.length ? (
            <ul className="flex flex-wrap gap-1.5">
              {tool.tags.map((tag) => (
                <li key={tag}>
                  <Link
                    href={`/?tags=${encodeURIComponent(tag)}`}
                    className="inline-block rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground hover:underline"
                  >
                    {tag}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            none
          )}
        </Field>
        <Field label="Verified">{tool.verified ? "Yes" : "No, based on one listing"}</Field>
        <Field label="Notes">{tool.notes ?? none}</Field>
        <Field label="Sources">
          <ul className="list-disc space-y-1 pl-4">
            {tool.sources.map((s) => (
              <li key={s}>
                <a href={s} className={linkClass} target="_blank" rel="noopener noreferrer">
                  {s.replace(/^https:\/\//, "")}
                </a>
              </li>
            ))}
          </ul>
        </Field>
        <Field label="Last checked">
          <time dateTime={tool.last_checked}>{tool.last_checked}</time>
        </Field>
      </dl>
    </article>
  );
}
