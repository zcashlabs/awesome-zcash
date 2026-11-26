import { cn } from "@/lib/utils";
import { STATUS_LABELS, type Category, type Status } from "@/lib/constants";

const DOT: Record<Status, string> = {
  active: "bg-status-active",
  maintenance: "bg-status-maintenance",
  deprecated: "bg-status-deprecated",
  eol: "bg-status-eol",
};
const TEXT: Record<Status, string> = {
  active: "text-status-active",
  maintenance: "text-status-maintenance",
  deprecated: "text-status-deprecated",
  eol: "text-status-eol",
};

export function StatusDot({ status, className }: { status: Status; className?: string }) {
  return (
    <span className={cn("relative inline-flex size-2 shrink-0", className)} aria-hidden>
      {status === "active" && (
        <span className={cn("absolute inset-0 rounded-full opacity-40 motion-safe:animate-ping", DOT[status])} />
      )}
      <span className={cn("relative size-2 rounded-full", DOT[status])} />
    </span>
  );
}

export function StatusLabel({ status, className }: { status: Status; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", TEXT[status], className)}>
      <StatusDot status={status} />
      {STATUS_LABELS[status]}
    </span>
  );
}

const TILE_SIZE = {
  sm: "size-6 rounded-md text-xs",
  md: "size-10 rounded-lg text-base",
  lg: "size-16 rounded-2xl text-2xl",
};

/** Letter tile tinted by category. Decorative: the tool name is always next to it. */
export function ToolTile({
  name,
  category,
  size = "md",
  className,
}: {
  name: string;
  category: Category;
  size?: keyof typeof TILE_SIZE;
  className?: string;
}) {
  const letter = (name.match(/[a-z0-9]/i)?.[0] ?? "?").toUpperCase();
  return (
    <span
      data-cat={category}
      aria-hidden
      className={cn("tile grid shrink-0 place-items-center font-semibold select-none", TILE_SIZE[size], className)}
    >
      {letter}
    </span>
  );
}

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 items-center rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-7 place-items-center rounded-lg bg-primary font-mono text-sm font-bold text-primary-foreground shadow-[0_0_20px_-4px_var(--glow)]",
        className,
      )}
    >
      Z
    </span>
  );
}
