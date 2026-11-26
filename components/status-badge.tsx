import { cn } from "@/lib/utils";
import { STATUS_BADGE_CLASS, STATUS_DOT_CLASS, STATUS_LABELS } from "@/lib/categories";
import type { Status } from "@/lib/constants";

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full border px-2 text-xs font-medium whitespace-nowrap",
        STATUS_BADGE_CLASS[status],
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", STATUS_DOT_CLASS[status])} />
      {STATUS_LABELS[status]}
    </span>
  );
}
