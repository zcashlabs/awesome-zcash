<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Zcash Toolkit

A static directory of Zcash tools built with Next.js (static export), Tailwind CSS v4 and shadcn/ui. All content comes from `data/tools.json`.

## Data

`data/tools.json` is an array of tool entries. Every key is always present. The zod schema lives in `lib/schema.ts`; plain constants that client code can import live in `lib/constants.ts`.

### Schema

| Key | Type | Notes |
| --- | --- | --- |
| `id` | string | kebab-case, unique |
| `name` | string | display name |
| `url` | string | official site, https |
| `repo` | string or null | source repo URL |
| `category` | enum | see the category table below |
| `tags` | string[] | lowercase kebab-case |
| `description` | string | one plain sentence, no em or en dashes, 160 characters or less |
| `maintainer` | string or null | team or person |
| `license` | string or null | SPDX id when GitHub reports one |
| `status` | enum | `active`, `maintenance`, `deprecated`, `eol` |
| `status_evidence` | string | why the status was chosen |
| `platforms` | string[] | for example `ios`, `android`, `web`, `browser-extension`, `hardware`, `cli`, `rust` |
| `sources` | string[] | URLs used to verify the entry, at least one |
| `verified` | boolean | `false` means it relies on one listing or an X post |
| `notes` | string or null | extra context |
| `last_checked` | string | ISO date |

### Categories

Keep this order and these labels.

| Slug | Label |
| --- | --- |
| `wallets` | Wallets |
| `nodes` | Nodes and wallet servers |
| `light-client-infra` | Light-client infrastructure |
| `sdks-libraries` | SDKs and libraries |
| `dev-tooling` | Dev tooling and local testnets |
| `block-explorers` | Block explorers |
| `payments` | Payments and merchant tools |
| `swaps-bridges` | Swaps and bridges |
| `mining` | Mining |
| `data-analytics` | Data, analytics and APIs |
| `ai-agents` | AI and agent tools |
| `education-docs` | Education and docs |
| `privacy-research` | Privacy and research |

### Status rules

- `active`: maintained and working.
- `maintenance`: works, but there is little recent activity.
- `deprecated`: replaced or no longer supported.
- `eol`: officially ended.

`deprecated` and `eol` entries must have a non-empty `status_evidence`.

### Writing rules

- One factual sentence per description.
- No em dashes or en dashes anywhere.
- No hype, and no "first" or "only" claims.
- Every entry needs at least one source.
- Do not list tokens or coin launches.

### Checks before committing

```bash
npm run validate
npm run build
npm run check-links
```
