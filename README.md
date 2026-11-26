# Zcash Toolkit

A static directory of Zcash tools: wallets, nodes, SDKs, explorers, payments, swaps, mining, data, AI tools, docs and research. Every entry lives in one JSON file, `data/tools.json`, and the site is built from it as a fully static export.

The layout is inspired by [ETH.sh](https://eth.sh) and its [Web3 AI Skills directory](https://skills.eth.sh). We borrowed the ideas, not the code: ETH.sh uses Chakra UI and this project uses [shadcn/ui](https://ui.shadcn.com).

## Stack

- Next.js 16 (App Router, TypeScript) with `output: "export"`, so there is no server runtime
- Tailwind CSS v4 (CSS-first config in `app/globals.css`) and shadcn/ui
- next-themes for light, dark and system themes; lucide-react icons
- zod v4 for the data schema; tsx for scripts
- Playwright with axe-core, plus Lighthouse, for accessibility checks

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # writes the static site to out/
npx serve out        # preview the static build
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Validate the data through zod and write the static export to `out/` |
| `npm run lint` | ESLint |
| `npm run validate` | Check `data/tools.json` against the schema and the extra rules, then print a summary |
| `npm run check-links` | Check every `url`, `repo` and `sources` link (x.com is skipped) and write `reports/link-check.json` |
| `npm run test:a11y` | Run axe in light and dark mode on the built site and save screenshots to `screenshots/` (needs `npm run build` first) |
| `npm run lighthouse` | Run Lighthouse on the built site, write `reports/lighthouse.json`, fail if accessibility is below 95 |
| `npm run og-image` | Regenerate `app/opengraph-image.png` and `app/twitter-image.png` |

## Environment variables

Set these before `npm run build` when deploying. Both are read at build time and baked into the static files.

| Variable | Default | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Canonical URLs, Open Graph, sitemap, robots and llms.txt |
| `NEXT_PUBLIC_REPO_URL` | `https://github.com/zcashlabs/awesome-zcash` | GitHub links and the "Add a tool" issue form link |

Example: `NEXT_PUBLIC_SITE_URL=https://example.org npm run build`.

## Add a tool

The easy way: open the [Add a tool issue form](https://github.com/zcashlabs/awesome-zcash/issues/new?template=add-tool.yml) and fill it in.

Or edit the data directly:

1. Add an entry to `data/tools.json`. The schema and writing rules are in [AGENTS.md](AGENTS.md).
2. Run `npm run validate` and fix any errors.
3. Run `npm run build` and, if you can, `npm run check-links`.
4. Open a pull request with the sources that confirm the tool exists and who maintains it.

We list tools, not tokens or coin launches.

## Folder layout

```
app/                      Routes: home, tools/[id], llms.txt, sitemap, robots, OG images
components/               Site components (header, footer, cards, command menu, theme)
components/directory/     Search, filters and grouped results on the home page
components/ui/            shadcn/ui components
data/tools.json           The dataset
lib/                      Schema (zod), constants, data helpers, site config
scripts/                  validate, check-links, lighthouse and og-image scripts
tests/                    Playwright and axe accessibility tests
reports/                  Link check and Lighthouse output
screenshots/              Screenshots saved by the accessibility tests
.github/                  Issue form and CI workflow
```

The `/llms.txt` route outputs a plain-text catalog of every tool for language models, generated from the same data.
