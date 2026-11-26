"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { hostOf } from "@/lib/host";

export function Favicon({ url, className }: { url: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // The image can fail before hydration attaches onError; check once mounted.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-md bg-muted", className)}>
        <Globe className="size-4 text-muted-foreground" aria-hidden />
      </span>
    );
  }
  return (
    <Image
      ref={ref}
      src={`https://www.google.com/s2/favicons?domain=${hostOf(url)}&sz=64`}
      alt=""
      width={32}
      height={32}
      loading="lazy"
      unoptimized
      onError={() => setFailed(true)}
      className={cn("size-8 shrink-0 rounded-md bg-white p-0.5 ring-1 ring-foreground/10", className)}
    />
  );
}
