# Technical SEO fixes — December 2026

## URL policy

- Preferred storefront origin: `https://www.jardinbotanica.com` (`NEXT_PUBLIC_SITE_URL`).
- Keep country-prefixed URLs: `/in` and `/in/...` for India. This retains existing URLs and supports additional markets later.
- Unprefixed URLs permanently redirect (308) to the configured default country, currently India. IP geolocation no longer changes that destination.
- Explicit supported country prefixes remain intact, irrespective of IP country. Do not add hreflang entries for markets/translations that have not launched.
- Every public page receives an absolute self-referencing canonical without query strings or trailing slashes. Product/article metadata can override the copy without losing the canonical.
- Shared main layout now uses the SEO origin rather than a potentially different application base URL.

```mermaid
flowchart LR
  A[Unprefixed public URL] -->|308| B[/in/preferred-path]
  C[Known inundefined concatenation] -->|308| B
  B --> D[200 HTML with canonical and CMS metadata]
  E[Published Medusa products and Sanity articles] --> F[Canonical sitemap URLs]
  G[Account/cart/checkout/reset routes] --> H[Noindex; excluded from sitemap]
```

## Findings and changes

| Report item | Finding | Change or remaining action |
| --- | --- | --- |
| Canonicals/country routing | Live Lab and PDP HTML had no canonical; unprefixed URLs returned 307. | Shared country layout supplies canonicals. Stable default-country 308 redirects preserve query strings. Country URLs render without requiring cookies. |
| Metadata | Live Lab HTML had no title/description. Sanity already contains the supplied Lab SEO copy. Products/articles requested `product-...`/`blog-...` keys while published SEO records use plain slugs. | Landing pages load published SEO server-side. Products/articles prefer their actual slugs, retaining prefixed keys as fallback. Case-insensitive lookup handles the existing capitalized Saffron article slug; the Living Material SEO slug has an explicit alias. Removed five browser effects that overwrote supplied metadata. |
| Animated headings | Live Lab H1 text was `|` in the initial HTML, alongside multiple H1s. | Lab now has one permanent H1 and complete, accessible section H2 text in the initial HTML. Animated text/cursors are decorative; visual animation remains. |
| Malformed URLs | Live `/inundefined` redirected to another bad path, `/in/inundefined`. Journal URL mapping is already present, but string concatenation remains brittle. | Guard shared localized links against missing values and double country prefixes. Navigation/journal use that helper. Repair the known `/xxundefined` prefix with 308; unrelated invalid URLs remain 404. |
| Four candle PDPs | Canonicals missing. CMS product SEO not selected. | Distinct country-prefixed canonical for each handle; use existing CMS SEO; product structured data uses actual variant prices and inventory fields. Saffron Amberwood currently has no separate product pageSeo entry, so its distinct Medusa title/description remain the fallback. |
| Legacy blogs | The full On Wax legacy slug already returned 308 to `/in/journal/spaces/on-wax-rooms-and-scent-home-fragrance-guide`. Short historical slugs were not resolved. | Keep existing CMS-driven permanent redirects; add explicit On Wax/Living Material historical aliases. Unknown/unpublished articles still return 404. |
| Structured data | No Organization/WebSite/Product/Breadcrumb JSON-LD found in application code. | Add OnlineStore (an Organization subtype), WebSite, Product/Offer and BreadcrumbList data. Brand description identifies personal care and home fragrance. No invented ratings/reviews/prices. JSON-LD escapes `<` from CMS content. |
| Utility indexing | Account layout already checks the customer and redirects anonymous visitors to sign-in; orders use authenticated Medusa calls. | Add `noindex, follow` metadata and X-Robots-Tag for account, auth, cart, checkout, order, reset and search routes. Keep them crawlable so search engines can see noindex. Sitemap never includes them. |
| Sitemap | Static XML had dated entries and preview/hidden pages. | Replace with hourly revalidated sitemap: curated public landing pages, all published sales-channel products (paginated), published Sanity articles. Drafts and utility/demo routes are excluded. Existing `/sitemap.xml` location remains. |
| Legacy app subdomain | Runtime reads show the current Medusa API is served from `https://app.jardinbotanica.com/store/...`. Image allowlists also refer to this host. | Per the owner's instruction, use noindex rather than redirecting this domain. The backend Docker stack now configures Traefik to return `X-Robots-Tag: noindex` for every response on the app host, while preserving the API and admin. Requires service-label deployment. |

## Configuration and rollout

1. Confirm production `NEXT_PUBLIC_SITE_URL=https://www.jardinbotanica.com` and `NEXT_PUBLIC_DEFAULT_REGION=in`.
2. Deploy frontend changes after review. No database migration or backend deployment is required for these application fixes.
3. Run `node scripts/check-seo.cjs` and `node scripts/check-journal-links.cjs` locally.
4. Run `node scripts/check-seo-http.cjs https://www.jardinbotanica.com` after deployment. It checks redirect status codes, cookie-free Googlebot HTML, one canonical per page, supplied titles, Lab headings, four candle PDPs, JSON-LD, anonymous account redirect, utility noindex and the sitemap.
5. Use Search Console URL Inspection for `/in/the-lab` and all four candle PDPs. Confirm the user-declared canonical in Live Test; request indexing. Google-selected canonical requires the indexed URL report and cannot be confirmed from public HTML.
6. Resubmit `/sitemap.xml`. Review duplicate/redirect reports after Google recrawls. The unprefixed PDP being classified as a redirect is expected; the `/in/products/...` URL should be indexed.
7. Check Product data with Google's Rich Results Test and general JSON-LD with Schema Markup Validator. Local checks validate syntax, actual prices and representative fields; they do not replace those external validators.
8. Already-indexed utility URLs will disappear after Google recrawls the noindex response. If urgent, request temporary removal in Search Console as well.
9. Deploy the backend Traefik service-label change for site-wide `app.` noindex (see backend `docs/app-subdomain-noindex.md`). No backend image rebuild is needed. The API remains active on that host. Apex-to-www redirect is configured in the frontend for requests reaching this deployment; HTTP/TLS and domain attachment still depend on the hosting provider.

## Future international rollout

- Add the country to Medusa and test its catalogue, currency, checkout and URLs before exposing it to crawlers.
- The current sitemap intentionally lists the default country only. Extend sitemap markets explicitly when another market launches, and add reciprocal language-region hreflang links for actual localized equivalents.
- Do not use geolocation to force visitors away from an explicitly selected market URL.

Google can rewrite result titles even when supplied metadata is correct. This patch makes the supplied title, description, canonical and complete page headings available in the initial crawler HTML; Search Console recrawling and title selection remain Google's decisions.

## Local verification

- Routing/metadata/sitemap/schema unit checks and existing journal URL checks pass.
- Production build passes. HTTP checks against that local production build pass for homepage, Lab, Home Creations, Candles, Body & Hands, Journal, FAQ, all four candle PDPs, On Wax article, utility noindex, anonymous account redirect, old short On Wax URL and an unknown-path 404.
- Complete TypeScript check still reports the existing 97 diagnostics; no errors were added in the new SEO modules. This repository already configures the Next build to skip type errors.
- Backend Docker stack parses successfully and its noindex header middleware precedes the existing redirect middleware. Live header verification requires deploying these labels to the server.

References: [Google canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [Next.js metadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata), [Next.js crawler metadata control](https://nextjs.org/docs/app/api-reference/config/next-config-js/htmlLimitedBots).
