import { getPageSEOSanity } from "@lib/sanity"
import { buildMetadata } from "@lib/seo"
import { SEO_PAGES } from "@lib/seo-pages"
import { getSEOBaseURL } from "@lib/util/env"
import { isUtilityPath } from "@lib/util/storefront-url"
import JsonLd from "@modules/common/components/json-ld"
import type { Metadata } from "next"
import { headers } from "next/headers"

export async function generateMetadata({ params }: { params: Promise<{ countryCode: string }> }): Promise<Metadata> {
  const { countryCode } = await params
  const currentPath = (await headers()).get("x-current-path")?.split("?")[0] || `/${countryCode}`
  const path = currentPath.replace(/\/+$/, "") || `/${countryCode}`
  const slug = path.slice(countryCode.length + 2)
  const fallback = SEO_PAGES[slug]
  const metadata = fallback ? buildMetadata(await getPageSEOSanity(slug), fallback) : {}
  const canonical = new URL(path, getSEOBaseURL()).href
  const utility = isUtilityPath(path)

  return {
    ...metadata,
    metadataBase: new URL(getSEOBaseURL()),
    alternates: utility ? { canonical: null } : { canonical },
    ...(utility ? { robots: { index: false, follow: true } } : {}),
    openGraph: { ...metadata.openGraph, url: utility ? undefined : canonical },
  }
}

export default async function CountryLayout({ children, params }: { children: React.ReactNode; params: Promise<{ countryCode: string }> }) {
  const { countryCode } = await params
  const path = (await headers()).get("x-current-path")?.split("?")[0]?.replace(/\/+$/, "") || `/${countryCode}`
  const segments = path.split("/").filter(Boolean)
  const breadcrumbs = segments.map((segment, index) => ({
    "@type": "ListItem", position: index + 1,
    name: index === 0 ? "Home" : decodeURIComponent(segment).replace(/-/g, " "),
    item: new URL(`/${segments.slice(0, index + 1).join("/")}`, getSEOBaseURL()).href,
  })).filter((_, index) => !["products", "categories", "collections"].includes(segments[index]) && !(segments[1] === "journal" && index === 2))
    .map((item, index) => ({ ...item, position: index + 1 }))
  return <>
    {!isUtilityPath(path) && breadcrumbs.length > 1 && <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: breadcrumbs }} />}
    {children}
  </>
}
