import { sdk } from "@lib/config"
import { SITEMAP_PAGES } from "@lib/seo-pages"
import { getSEOBaseURL } from "@lib/util/env"
import { getJournalPath } from "@lib/util/journal-url"
import { DEFAULT_COUNTRY } from "@lib/util/storefront-url"
import { client } from "../sanity/lib/client"
import type { MetadataRoute } from "next"

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSEOBaseURL()
  const paths = SITEMAP_PAGES.map((slug) => `/${DEFAULT_COUNTRY}${slug ? `/${slug}` : ""}`)
  // Public requests only: the sitemap must never depend on a visitor's account/cart cookies.
  let offset = 0
  let count = 0
  do {
    const result = await sdk.client.fetch<{ products: { handle: string | null }[]; count: number }>("/store/products", {
      query: { limit: 100, offset, fields: "handle" },
      next: { revalidate: 3600 },
    })
    count = result.count
    paths.push(...result.products.filter((product) => product.handle).map((product) => `/${DEFAULT_COUNTRY}/products/${encodeURIComponent(product.handle!)}`))
    if (!result.products.length && offset < count) throw new Error("Incomplete product sitemap response")
    offset += result.products.length
  } while (offset < count)

  const articles = await client.fetch<{ slug: string; category?: string }[]>(
    `*[_type in ["blog", "blogTemplate1"] && defined(slug.current) && !(_id in path("drafts.**"))]{"slug": slug.current, category}`,
    {}, { next: { revalidate: 3600 } }
  )
  paths.push(...articles.map((article) => getJournalPath(article.slug, article.category, DEFAULT_COUNTRY)))
  return Array.from(new Set(paths)).map((path) => ({ url: new URL(path, base).href }))
}
