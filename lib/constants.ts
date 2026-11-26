// Plain constants with no zod dependency, safe to import from client components.
// lib/schema.ts re-exports these alongside the zod schema.

export const CATEGORIES = [
  { slug: "wallets", label: "Wallets" },
  { slug: "nodes", label: "Nodes and wallet servers" },
  { slug: "light-client-infra", label: "Light-client infrastructure" },
  { slug: "sdks-libraries", label: "SDKs and libraries" },
  { slug: "dev-tooling", label: "Dev tooling and local testnets" },
  { slug: "block-explorers", label: "Block explorers" },
  { slug: "payments", label: "Payments and merchant tools" },
  { slug: "swaps-bridges", label: "Swaps and bridges" },
  { slug: "mining", label: "Mining" },
  { slug: "data-analytics", label: "Data, analytics and APIs" },
  { slug: "ai-agents", label: "AI and agent tools" },
  { slug: "education-docs", label: "Education and docs" },
  { slug: "privacy-research", label: "Privacy and research" },
] as const;

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as unknown as [
  (typeof CATEGORIES)[number]["slug"],
  ...(typeof CATEGORIES)[number]["slug"][],
];

export const STATUSES = ["active", "maintenance", "deprecated", "eol"] as const;

export const STATUS_LABELS: Record<(typeof STATUSES)[number], string> = {
  active: "Active",
  maintenance: "Maintenance",
  deprecated: "Deprecated",
  eol: "EOL",
};

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];
export type StatusValue = (typeof STATUSES)[number];
export type Category = CategorySlug;
export type Status = StatusValue;
