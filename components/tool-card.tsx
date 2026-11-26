import Link from "next/link";
import { Code2, ExternalLink, ShieldQuestion } from "lucide-react";
import { Favicon } from "@/components/favicon";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { hostOf, sameUrl } from "@/lib/host";
import type { ClientTool } from "@/lib/tool-sort";
import { cn } from "@/lib/utils";

const MAX_TAGS = 4;

export function ToolCard({ tool, headingLevel = 3 }: { tool: ClientTool; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const retired = tool.status === "deprecated" || tool.status === "eol";
  const showSource = tool.repo && !sameUrl(tool.repo, tool.url);
  const extraTags = tool.tags.length - MAX_TAGS;

  return (
    <Card
      className={cn(
        "h-full gap-3 px-4 py-4 transition-shadow hover:ring-foreground/25",
        retired && "border border-dashed border-input bg-muted/60 ring-0",
      )}
    >
      <div className="flex items-start gap-3">
        <Favicon url={tool.url} />
        <div className="min-w-0 flex-1">
          <Heading className="text-base leading-tight font-semibold">
            <Link href={`/tools/${tool.id}/`} className="rounded-sm hover:underline underline-offset-4">
              {tool.name}
            </Link>
          </Heading>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {tool.maintainer ? (
              <>
                {tool.maintainer}
                <span aria-hidden> · </span>
              </>
            ) : null}
            {hostOf(tool.url)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {retired ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" className="rounded-full" aria-label={`Status: ${tool.status === "eol" ? "EOL" : "Deprecated"}. ${tool.status_evidence}`}>
                <StatusBadge status={tool.status} />
              </button>
            </TooltipTrigger>
            <TooltipContent>{tool.status_evidence}</TooltipContent>
          </Tooltip>
        ) : (
          <StatusBadge status={tool.status} />
        )}
        {!tool.verified && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="inline-flex h-5 items-center gap-1 rounded-full border border-dashed border-input px-2 text-xs font-medium text-muted-foreground"
              >
                <ShieldQuestion className="size-3" aria-hidden />
                Unverified
              </button>
            </TooltipTrigger>
            <TooltipContent>Based on one listing. Check before relying on it.</TooltipContent>
          </Tooltip>
        )}
      </div>

      <p className="text-sm leading-relaxed text-foreground/90">{tool.description}</p>

      <div className="mt-auto flex items-end justify-between gap-2">
        <ul className="flex flex-wrap gap-1" aria-label="Tags">
          {tool.tags.slice(0, MAX_TAGS).map((tag) => (
            <li key={tag} className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
              {tag}
            </li>
          ))}
          {extraTags > 0 && (
            <li className="rounded-md px-1 py-0.5 text-[11px] text-muted-foreground">
              <span aria-hidden>+{extraTags}</span>
              <span className="sr-only">and {extraTags} more</span>
            </li>
          )}
        </ul>
        <div className="flex shrink-0 gap-1">
          <Button asChild variant="ghost" size="icon-sm">
            <a href={tool.url} target="_blank" rel="noopener noreferrer" aria-label={`Website: ${tool.name} (opens in a new tab)`}>
              <ExternalLink aria-hidden />
            </a>
          </Button>
          {showSource && (
            <Button asChild variant="ghost" size="icon-sm">
              <a href={tool.repo!} target="_blank" rel="noopener noreferrer" aria-label={`Source: ${tool.name} (opens in a new tab)`}>
                <Code2 aria-hidden />
              </a>
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
