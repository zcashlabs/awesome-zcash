import { z } from "zod";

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

export const CategorySchema = z.enum(CATEGORY_SLUGS);
export const StatusSchema = z.enum(STATUSES);

const httpsUrl = z
  .url()
  .refine((u) => u.startsWith("https://"), { message: "URL must use https" });

const DASHES = /[–—]/;

export const ToolSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "id must be kebab-case"),
  name: z.string().min(1).refine((s) => !DASHES.test(s), { message: "name must not contain em or en dashes" }),
  url: httpsUrl,
  repo: httpsUrl.nullable(),
  category: CategorySchema,
  tags: z.array(z.string()),
  description: z
    .string()
    .min(1)
    .refine((s) => !DASHES.test(s), { message: "description must not contain em or en dashes" }),
  maintainer: z.string().nullable(),
  license: z.string().nullable(),
  status: StatusSchema,
  status_evidence: z.string(),
  platforms: z.array(z.string()),
  sources: z.array(httpsUrl).min(1),
  verified: z.boolean(),
  notes: z.string().nullable(),
  last_checked: z.iso.date(),
});

export const ToolsSchema = z.array(ToolSchema);

export type Tool = z.infer<typeof ToolSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type Status = z.infer<typeof StatusSchema>;
