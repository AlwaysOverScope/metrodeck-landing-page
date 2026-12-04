# MetroDeck Landing Page

Official SEO/AEO-prerendered Vue 3 + Vite landing page for [**MetroDeck**](https://github.com/AlwaysOverScope/metrodeck) (`AlwaysOverScope`), styled with the OLED Ink Dark (v3) design system.

## Cloudflare Pages Setup

Connect this repository directly in **Cloudflare Pages**:

- **Production branch:** `main`
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Environment variable (optional):** `SITE_URL=https://your-custom-domain.com` (automatically falls back to `CF_PAGES_URL` or `https://metrodeck.dev` for canonical tags, `sitemap.xml`, `robots.txt`, `llms.txt`, and Schema.org JSON-LD).

## Local Development

```bash
npm ci
npm run dev
```

## Production SSG Build

```bash
npm run build
```

Builds the client bundle, renders static HTML + Schema.org JSON-LD via Vue SSR (`scripts/prerender.mjs`), resolves canonical URLs across `dist/`, and outputs a pure static Cloudflare Pages directory in `dist/`.
