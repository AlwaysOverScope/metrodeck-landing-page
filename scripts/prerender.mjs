import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(__dirname, "..");
const distDir = path.join(siteRoot, "dist");
const ssrDir = path.join(siteRoot, "dist-ssr");

// Use custom domain SITE_URL if set, otherwise Cloudflare Pages URL, otherwise default canonical
const rawSiteUrl =
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  process.env.CF_PAGES_URL ||
  "https://metrodeck.dev";
const siteUrl = rawSiteUrl.replace(/\/+$/, "");

function buildJsonLd(url, faqItems) {
  const graph = [
    {
      "@type": "Organization",
      "@id": `${url}/#organization`,
      name: "AlwaysOverScope",
      url: "https://github.com/AlwaysOverScope",
      sameAs: [
        "https://github.com/AlwaysOverScope",
        "https://github.com/AlwaysOverScope/metrodeck",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${url}/#website`,
      name: "MetroDeck",
      url: `${url}/`,
      description:
        "MetroDeck is an open-source, self-hosted Rust control plane for sandboxed AI coding agents, homelab telemetry, and offline-first approvals.",
      publisher: { "@id": `${url}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${url}/#software`,
      name: "MetroDeck",
      alternateName: "MetroDeck Control Plane",
      description:
        "Open-source, least-privilege Rust control plane for supervising AI coding agents (Claude Code, Codex CLI, Antigravity) inside isolated lock-ai sandboxes alongside Proxmox VE and UPS homelab telemetry, with NYC-subway-proof offline sync.",
      url: `${url}/`,
      downloadUrl: "https://github.com/AlwaysOverScope/metrodeck/releases",
      codeRepository: "https://github.com/AlwaysOverScope/metrodeck",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Linux, macOS, Windows, Android, Web",
      softwareVersion: "0.1.0",
      license: "https://opensource.org/license/mit",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Fail-closed least-privilege Policy Prover (default deny)",
        "Zero-direct-internet lock-ai sandboxes via Firecracker, Bubblewrap, and QEMU",
        "Isolated AI provider credentials for Claude Code, Codex CLI, and Antigravity",
        "NYC-subway-proof offline SQLite WAL outbox with UUIDv7 idempotent deduplication",
        "2-phase human-in-the-loop approval workflows from Android and Desktop",
        "Homelab Proxmox VE, Docker, SSH, and NUT UPS power monitoring",
        "Pluggable custom tool SDK (mdt-sdk)",
      ],
      publisher: { "@id": `${url}/#organization` },
    },
    {
      "@type": "FAQPage",
      "@id": `${url}/#faq`,
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ];

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}

async function run() {
  const entryPath = pathToFileURL(path.join(ssrDir, "entry-server.js")).href;
  const { render } = await import(entryPath);
  const { html: appHtml, faqItems } = await render();

  const indexPath = path.join(distDir, "index.html");
  let template = fs.readFileSync(indexPath, "utf-8");

  const jsonLdScript = `<script type="application/ld+json">${buildJsonLd(siteUrl, faqItems)}</script>`;
  template = template
    .replace("<!--app-html-->", appHtml)
    .replace("<!--json-ld-->", jsonLdScript)
    .replaceAll("__SITE_URL__", siteUrl);

  fs.writeFileSync(indexPath, template, "utf-8");

  // Resolve __SITE_URL__ and __BUILD_DATE__ across static SEO/AEO assets in dist/
  const buildDate = new Date().toISOString().slice(0, 10);
  for (const file of ["robots.txt", "sitemap.xml", "llms.txt", "llms-full.txt"]) {
    const filePath = path.join(distDir, file);
    if (fs.existsSync(filePath)) {
      const content = fs
        .readFileSync(filePath, "utf-8")
        .replaceAll("__SITE_URL__", siteUrl)
        .replaceAll("__BUILD_DATE__", buildDate);
      fs.writeFileSync(filePath, content, "utf-8");
    }
  }

  // Clean temporary SSR bundle so dist/ contains pure Cloudflare Pages output
  fs.rmSync(ssrDir, { recursive: true, force: true, maxRetries: 4, retryDelay: 120 });
  console.log(`Prerendered MetroDeck static HTML + SEO/AEO assets for ${siteUrl}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
