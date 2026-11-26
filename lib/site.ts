export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
export const repoUrl = (
  process.env.NEXT_PUBLIC_REPO_URL || "https://github.com/zcashlabs/awesome-zcash"
).replace(/\/+$/, "");
export const addToolUrl = `${repoUrl}/issues/new?template=add-tool.yml`;

export const siteName = "Zcash Toolkit";
export const siteDescription =
  "A directory of Zcash wallets, nodes, SDKs, explorers, payment tools and dev tooling.";
