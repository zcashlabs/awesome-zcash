import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  CalendarCheck,
  ExternalLink,
  Globe,
  Layers,
  MonitorSmartphone,
  Scale,
  ShieldQuestion,
  User,
} from "lucide-react";
import { CATEGORY_ICON } from "@/components/category-icons";
import { GitHubIcon } from "@/components/github-icon";
import { StatusLabel, ToolTile } from "@/components/site-bits";
import { ToolCard } from "@/components/tool-card";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABEL } from "@/lib/categories";
import { hostOf } from "@/lib/host";
import { siteName } from "@/lib/site";
import { clientTools, getTool, tools } from "@/lib/tools";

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

const linkClass = "text-zec-text underline underline-offset-4 break-all";
const none = <span className="text-muted-foreground">Not listed</span>;

export default async function ToolPage({ params }: PageProps<"/tools/[id]">) {
  const { id } = await params;
  const tool = getTool(id);
  if (!tool) notFound();
  const CatIcon = CATEGORY_ICON[tool.category];
  const related = clientTools()
    .filter((t) => t.category === tool.category && t.id !== tool.id)
    .sort((a, b) => Number(b.status === "active") - Number(a.status === "active"))
    .slice(0, 3);

  const meta = [
    { icon: Layers, label: "Category", value: CATEGORY_LABEL[tool.category] },
    { icon: Activity, label: "Status", value: <StatusLabel status={tool.status} className="text-sm" /> },
    { icon: Scale, label: "License", value: tool.license ?? none },
    { icon: MonitorSmartphone, label: "Platforms", value: tool.platforms.length ? tool.platforms.join(", ") : none },
    { icon: User, label: "Maintainer", value: tool.maintainer ?? none },
    {
      icon: CalendarCheck,
      label: "Last checked",
      value: (
        <time dateTime={tool.last_checked} className="font-mono">
          {tool.last_checked}
        </time>
      ),
    },
  ];

  return (
    <div className="relative">
      <div className="hero-glow pointer-events-none absolute inset-x-0 top-0 h-96" aria-hidden />
      <article className="relative mx-auto max-w-5xl px-4 pt-10 sm:px-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/#tools" className="inline-flex items-center gap-1">
                  <ArrowLeft className="size-3.5" aria-hidden />
                  Directory
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={`/?category=${tool.category}#tools`}>{CATEGORY_LABEL[tool.category]}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{tool.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <header className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start">
          <ToolTile name={tool.name} category={tool.category} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">{tool.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {tool.maintainer ? (
                <>
                  {tool.maintainer}
                  <span aria-hidden> · </span>
                </>
              ) : null}
              <span className="font-mono">{hostOf(tool.url)}</span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge variant="outline" className="h-7 gap-1.5 px-2.5">
                <StatusLabel status={tool.status} />
              </Badge>
              <Badge variant="outline" className="h-7 gap-1.5 px-2.5 font-normal">
                <CatIcon aria-hidden />
                {CATEGORY_LABEL[tool.category]}
              </Badge>
              {!tool.verified && (
                <Badge variant="outline" className="h-7 gap-1.5 border-dashed px-2.5 font-normal text-muted-foreground">
                  <ShieldQuestion aria-hidden />
                  Unverified: based on one listing. Check before relying on it.
                </Badge>
              )}
            </div>
            <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{tool.description}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="zec" asChild className="h-10 px-5">
                <a href={tool.url} target="_blank" rel="noopener noreferrer">
                  <Globe aria-hidden />
                  Visit website
                </a>
              </Button>
              {tool.repo && (
                <Button variant="outline" asChild className="h-10 border-input px-5">
                  <a href={tool.repo} target="_blank" rel="noopener noreferrer">
                    <GitHubIcon className="size-4" />
                    View source
                  </a>
                </Button>
              )}
            </div>
          </div>
        </header>

        <h2 className="sr-only">Details</h2>
        <dl className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {meta.map((m) => (
            <div key={m.label} className="rounded-xl border bg-card p-4 shadow-card">
              <dt className="flex items-center gap-2 font-mono text-xs tracking-wider text-muted-foreground uppercase">
                <m.icon className="size-3.5" aria-hidden />
                {m.label}
              </dt>
              <dd className="mt-2 text-sm font-medium">{m.value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="tags-heading" className="mt-10">
          <h2 id="tags-heading" className="text-sm font-semibold">
            Tags
          </h2>
          {tool.tags.length ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {tool.tags.map((tag) => (
                <li key={tag}>
                  <Link
                    href={`/?tags=${encodeURIComponent(tag)}#tools`}
                    className="inline-block rounded-md border bg-muted/50 px-2 py-1 font-mono text-xs text-muted-foreground hover:border-zec/40 hover:text-foreground"
                  >
                    {tag}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm">{none}</p>
          )}
        </section>

        <section aria-labelledby="evidence-heading" className="mt-10 grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border bg-card p-5 shadow-card">
            <h2 id="evidence-heading" className="text-sm font-semibold">
              Status evidence
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{tool.status_evidence || "Not listed"}</p>
            {tool.notes && (
              <>
                <h3 className="mt-5 text-sm font-semibold">Notes</h3>
                <p className="mt-2 text-sm break-words text-muted-foreground">{tool.notes}</p>
              </>
            )}
            <h3 className="mt-5 text-sm font-semibold">Verified</h3>
            <p className="mt-2 text-sm text-muted-foreground">{tool.verified ? "Yes" : "No, based on one listing"}</p>
          </div>
          <div className="rounded-xl border bg-card p-5 shadow-card">
            <h2 className="text-sm font-semibold">Sources</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {tool.sources.map((s) => (
                <li key={s} className="flex gap-2">
                  <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  <a href={s} className={linkClass} target="_blank" rel="noopener noreferrer">
                    {s.replace(/^https:\/\//, "")}
                  </a>
                </li>
              ))}
            </ul>
            {tool.repo && (
              <>
                <h3 className="mt-5 text-sm font-semibold">Source repository</h3>
                <p className="mt-2 text-sm">
                  <a href={tool.repo} className={linkClass} target="_blank" rel="noopener noreferrer">
                    {tool.repo.replace(/^https:\/\//, "")}
                  </a>
                </p>
              </>
            )}
          </div>
        </section>

        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-14">
            <h2 id="related-heading" className="mb-4 text-xl font-semibold tracking-tight">
              Related tools
            </h2>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((t) => (
                <li key={t.id}>
                  <ToolCard tool={t} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </div>
  );
}
