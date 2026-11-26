import { z } from "zod";

import { CATEGORIES, CATEGORY_SLUGS, STATUSES, STATUS_LABELS } from "@/lib/constants";

export { CATEGORIES, CATEGORY_SLUGS, STATUSES, STATUS_LABELS };

export const CategorySchema = z.enum(CATEGORY_SLUGS);
export const StatusSchema = z.enum(STATUSES);

const httpsUrl = z
  .url()
  .refine((u) => u.startsWith("https://"), { message: "URL must use https" });

const DASHES = /[\u2013\u2014]/;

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
