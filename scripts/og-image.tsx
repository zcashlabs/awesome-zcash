import { ImageResponse } from "next/og";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { siteName } from "../lib/site";
import { tools, usedCategoryCount } from "../lib/tools";

// Regenerates app/opengraph-image.png and app/twitter-image.png (1200x630).
// Run with: npm run og-image
const size = { width: 1200, height: 630 };

async function main() {
  const res = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#0a0a0a",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 20,
              background: "#F4B728",
              color: "#1A1A1A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 64,
              fontWeight: 700,
            }}
          >
            Z
          </div>
          <div style={{ fontSize: 72, fontWeight: 700 }}>{siteName}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 44, lineHeight: 1.3, color: "#e5e5e5" }}>
            Wallets, nodes, SDKs, explorers and dev tools for Zcash, in one directory.
          </div>
          <div style={{ fontSize: 32, color: "#F4B728" }}>
            {`${tools.length} tools in ${usedCategoryCount()} categories`}
          </div>
        </div>
      </div>
    ),
    size,
  );
  const png = Buffer.from(await res.arrayBuffer());
  for (const name of ["opengraph-image.png", "twitter-image.png"]) {
    writeFileSync(join(__dirname, "..", "app", name), png);
  }
  console.log(`Wrote app/opengraph-image.png and app/twitter-image.png (${png.length} bytes)`);
}

main();
