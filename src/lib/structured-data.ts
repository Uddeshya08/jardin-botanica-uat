import type { HttpTypes } from "@medusajs/types"

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c")
}

export function productStructuredData(product: HttpTypes.StoreProduct, url: string) {
  const offers = (product.variants || []).flatMap((variant) => {
    const price = variant.calculated_price
    if (typeof price?.calculated_amount !== "number" || !price.currency_code) return []
    const quantity = variant.inventory_quantity
    const availability = variant.manage_inventory === false || variant.allow_backorder === true
      ? "https://schema.org/InStock"
      : typeof quantity === "number" ? `https://schema.org/${quantity > 0 ? "InStock" : "OutOfStock"}` : undefined
    return [{
      "@type": "Offer", url, price: price.calculated_amount,
      priceCurrency: price.currency_code.toUpperCase(),
      availability, sku: variant.sku || undefined,
      seller: { "@id": `${new URL(url).origin}/#organization` },
    }]
  })
  return {
    "@context": "https://schema.org", "@type": "Product",
    "@id": `${url}#product`, name: product.title, description: product.description || undefined,
    url, image: Array.from(new Set([product.thumbnail, ...(product.images || []).map((image) => image.url)].filter(Boolean))),
    brand: { "@type": "Brand", name: "Jardin Botanica" },
    offers: offers.length ? offers : undefined,
  }
}
