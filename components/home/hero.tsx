"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Plus, Search, Sparkles } from "lucide-react";
import { useFilters } from "@/components/directory/filters-context";
import { Kbd } from "@/components/site-bits";
import { Button } from "@/components/ui/button";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero({
  toolCount,
  updatedLabel,
  addToolUrl,
}: {
  toolCount: number;
  updatedLabel: string;
  addToolUrl: string;
}) {
  const reduce = useReducedMotion();
  const { filters, update } = useFilters();
  // Same initial and animate props on server and client; reduced motion only drops the duration.
  const fade = (delay: number) => ({
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: reduce ? { duration: 0 } : { duration: 0.5, delay, ease: EASE },
  });
  const goToTools = () =>
    document.getElementById("tools")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });

  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden">
      <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center px-4 pt-20 pb-8 text-center sm:pt-28">
        <motion.a
          {...fade(0)}
          href="#tools"
          className="inline-flex items-center gap-2 rounded-full border bg-surface/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur hover:text-foreground"
        >
          <Sparkles className="size-3.5 text-zec-text" aria-hidden />
          <span className="font-mono">
            {toolCount} tools, updated {updatedLabel}
          </span>
        </motion.a>
        <motion.h1
          {...fade(0.05)}
          id="hero-heading"
          className="text-title mt-6 pb-2 text-5xl font-semibold tracking-[-0.045em] sm:text-7xl md:text-8xl"
        >
          Zcash Toolkit
        </motion.h1>
        <motion.p {...fade(0.1)} className="mt-4 max-w-xl text-lg text-balance text-muted-foreground">
          Wallets, nodes, SDKs, explorers and dev tools for Zcash, in one directory.
        </motion.p>
        <motion.div {...fade(0.15)} className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="zec" size="lg" asChild className="h-10 px-5">
            <a href="#tools">
              Browse tools <ArrowRight aria-hidden />
            </a>
          </Button>
          <Button variant="outline" size="lg" asChild className="h-10 px-5">
            <a href={addToolUrl} target="_blank" rel="noopener noreferrer">
              <Plus aria-hidden />
              Add a tool
            </a>
          </Button>
        </motion.div>
        <motion.form
          {...fade(0.2)}
          role="search"
          aria-label="Search the directory"
          className="mt-12 w-full max-w-2xl"
          onSubmit={(e) => {
            e.preventDefault();
            goToTools();
          }}
        >
          <label className="flex h-14 items-center gap-3 rounded-2xl border border-input bg-card/80 px-5 shadow-card backdrop-blur transition-colors focus-within:border-zec/60 focus-within:shadow-[0_0_0_4px_var(--glow)]">
            <Search className="size-5 text-muted-foreground" aria-hidden />
            <span className="sr-only">Search tools</span>
            <input
              type="search"
              value={filters.q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="Search wallets, nodes, SDKs..."
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
            />
            <Kbd>↵</Kbd>
          </label>
        </motion.form>
      </div>
    </section>
  );
}
