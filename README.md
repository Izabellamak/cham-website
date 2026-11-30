# CHAM website

Static bilingual (French / English) website for CHAM.

## Structure
- `public/` — deployable website files
- `wrangler.jsonc` — Cloudflare Workers Static Assets configuration
- `.github/workflows/deploy.yml` — deploys on pushes to `main`

## Local preview
Serve the `public/` directory with any static HTTP server.

## Cloudflare deployment
The GitHub Actions workflow requires these repository Actions secrets:
- `CLOUDFLARE_API_TOKEN` — token with permission to deploy Workers in the account that owns `cham.au`
- `CLOUDFLARE_ACCOUNT_ID` — the Cloudflare account ID that owns the Worker and custom domain

Then push to `main` or run the workflow manually from the Actions tab.

After the first successful Worker deployment, attach `cham.au` as a Workers custom domain in the same Cloudflare account. The Cloudflare connection used for this task currently has read-only access to the `cham.au` zone, so this final domain attachment requires an account member with Workers/DNS write permissions.

## SEO / discoverability
- Per-page titles and descriptions
- Canonical URLs and language alternates
- Open Graph and Twitter metadata
- Organization, WebSite, WebPage, ContactPage and SoftwareApplication JSON-LD
- XML sitemap and robots.txt
- Concise `llms.txt` orientation file
- Semantic page content and existing accessible navigation

No review ratings, prices, customer counts, integrations or performance guarantees have been invented.
