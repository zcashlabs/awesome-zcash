"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Globe, ShieldQuestion } from "lucide-react";
import { GitHubIcon } from "@/components/github-icon";
import { StatusLabel, ToolTile } from "@/components/site-bits";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { STATUS_LABELS } from "@/lib/constants";
import { hostOf, sameUrl } from "@/lib/host";
import type { ClientTool } from "@/lib/tool-sort";
import { cn } from "@/lib/utils";

const MAX_TAGS = 3;

function onMove(e: React.MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

function IconLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${label} (opens in a new tab)`}
          className="relative z-10 grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          {children}
        </a>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function ToolCard({
  tool,
  featured = false,
  inPresence = false,
}: {
  tool: ClientTool;
  featured?: boolean;
  /** Set when rendered inside AnimatePresence so new cards fade in and removed ones fade out. */
  inPresence?: boolean;
}) {
  const reduce = useReducedMotion();
  const retired = tool.status === "deprecated" || tool.status === "eol";
  const showSource = tool.repo && !sameUrl(tool.repo, tool.url);
  const extra = tool.tags.length - MAX_TAGS;

  return (
    <motion.article
      layout={inPresence && !reduce ? "position" : false}
      initial={inPresence && !reduce ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.98 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
      onMouseMove={onMove}
      className={cn(
        "spotlight group flex h-full flex-col rounded-xl border bg-card shadow-card transition-[translate,border-color,box-shadow] duration-200 focus-within:border-zec/50 hover:-translate-y-0.5 hover:border-zec/40 hover:shadow-[0_0_0_1px_oklch(0.82_0.16_80/12%),0_16px_40px_-20px_oklch(0.82_0.16_80/35%)]",
        featured ? "gradient-border p-6" : "p-5",
        retired && "border-dashed bg-muted/40",
      )}
    >
      <div className="flex items-start gap-3">
        <ToolTile name={tool.name} category={tool.category} size={featured ? "lg" : "md"} />
        <div className="min-w-0 flex-1">
          <h3 className={cn("truncate font-semibold tracking-tight", featured && "text-lg")}>
            <Link
              href={`/tools/${tool.id}/`}
              className="rounded-sm after:absolute after:inset-0 after:rounded-xl hover:underline underline-offset-4"
            >
              {tool.name}
            </Link>
          </h3>
          <p className="truncate text-xs text-muted-foreground">
            {tool.maintainer ? (
              <>
                {tool.maintainer}
                <span aria-hidden> · </span>
              </>
            ) : null}
            <span className="font-mono">{hostOf(tool.url)}</span>
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {retired ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="relative z-10 rounded-sm"
                aria-label={`Status: ${STATUS_LABELS[tool.status]}. ${tool.status_evidence}`}
              >
                <StatusLabel status={tool.status} />
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">{tool.status_evidence}</TooltipContent>
          </Tooltip>
        ) : (
          <StatusLabel status={tool.status} />
        )}
        {!tool.verified && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="relative z-10 inline-flex h-5 items-center gap-1 rounded-full border border-dashed border-input px-2 font-mono text-[11px] text-muted-foreground"
              >
                <ShieldQuestion className="size-3" aria-hidden />
                Unverified
              </button>
            </TooltipTrigger>
            <TooltipContent>Based on one listing. Check before relying on it.</TooltipContent>
          </Tooltip>
        )}
      </div>

      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{tool.description}</p>

      <div className="mt-auto flex items-center gap-2 pt-4">
        <ul className="flex min-w-0 flex-1 flex-wrap gap-1.5" aria-label="Tags">
          {tool.tags.slice(0, MAX_TAGS).map((tag) => (
            <li key={tag} className="rounded border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
              {tag}
            </li>
          ))}
          {extra > 0 && (
            <li className="px-1 py-0.5 font-mono text-[11px] text-muted-foreground">
              <span aria-hidden>+{extra}</span>
              <span className="sr-only">and {extra} more</span>
            </li>
          )}
        </ul>
        <div className="flex shrink-0 gap-0.5">
          <IconLink href={tool.url} label={`${tool.name} website`}>
            <Globe className="size-3.5" aria-hidden />
          </IconLink>
          {showSource && (
            <IconLink href={tool.repo!} label={`${tool.name} source`}>
              <GitHubIcon className="size-3.5" />
            </IconLink>
          )}
        </div>
      </div>
    </motion.article>
  );
}
