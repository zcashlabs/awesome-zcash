import { CATEGORIES, STATUS_LABELS, type Category, type Status } from "@/lib/constants";

export const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.label])) as Record<
  Category,
  string
>;

export const STATUS_BADGE_CLASS: Record<Status, string> = {
  active:
    "border-green-700/40 bg-green-50 text-green-900 dark:border-green-400/40 dark:bg-green-950 dark:text-green-200",
  maintenance:
    "border-amber-700/40 bg-amber-50 text-amber-900 dark:border-amber-400/40 dark:bg-amber-950 dark:text-amber-200",
  deprecated:
    "border-neutral-500/50 bg-neutral-100 text-neutral-800 dark:border-neutral-400/40 dark:bg-neutral-800 dark:text-neutral-200",
  eol: "border-red-700/40 bg-red-50 text-red-900 dark:border-red-400/40 dark:bg-red-950 dark:text-red-200",
};

export const STATUS_DOT_CLASS: Record<Status, string> = {
  active: "bg-green-600 dark:bg-green-400",
  maintenance: "bg-amber-600 dark:bg-amber-400",
  deprecated: "bg-neutral-500 dark:bg-neutral-400",
  eol: "bg-red-600 dark:bg-red-400",
};

export { STATUS_LABELS };
