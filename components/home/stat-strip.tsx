"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { GitHubIcon } from "@/components/github-icon";

/** Renders the final number on the server; counts up from 0 once in view unless motion is reduced. */
function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(to);
  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, to, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => setValue(Math.round(n)),
    });
    return () => controls.stop();
  }, [inView, reduce, to]);
  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}

export function StatStrip({
  tools,
  categories,
  active,
  repoUrl,
}: {
  tools: number;
  categories: number;
  active: number;
  repoUrl: string;
}) {
  const items = [
    { n: tools, label: "tools" },
    { n: categories, label: "categories" },
    { n: active, label: "active" },
  ];
  return (
    <section aria-label="Directory stats" className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((s) => (
          <li key={s.label} className="rounded-xl border bg-card p-5 shadow-card">
            <div className="font-mono text-3xl font-semibold tracking-tight sm:text-4xl">
              <Count to={s.n} />
            </div>
            <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
          </li>
        ))}
        <li>
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group block h-full rounded-xl border bg-card p-5 shadow-card transition-colors hover:border-zec/40"
          >
            <GitHubIcon className="size-8 text-muted-foreground transition-colors group-hover:text-zec-text sm:size-9" />
            <div className="mt-1 text-sm text-muted-foreground">Open source on GitHub</div>
          </a>
        </li>
      </ul>
    </section>
  );
}
