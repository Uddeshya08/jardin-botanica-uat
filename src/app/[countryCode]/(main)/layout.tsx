import { listCartOptions, retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { getSEOBaseURL } from "@lib/util/env"
import formatSummaryVariant from "@lib/util/format-summary-variant"
import type { StoreCartShippingOption } from "@medusajs/types"
import ScrollIndicator from "@modules/common/components/scroll-indicator"
import CartMismatchBanner from "@modules/layout/components/cart-mismatch-banner"
import FreeShippingPriceNudge from "@modules/shipping/components/free-shipping-price-nudge"
import { Footer } from "app/components/Footer"
import { AuthProvider } from "app/context/auth-context"
import { CartItemsProvider } from "app/context/cart-items-context"
import { GiftProvider } from "app/context/gift-context"
import { LedgerProvider } from "app/context/ledger-context"
import type { Metadata } from "next"

export const metadata: Metadata = {
  metadataBase: new URL(getSEOBaseURL()),
}

export default async function PageLayout(props: { children: React.ReactNode }) {
  const customer = await retrieveCustomer()
  const cart = await retrieveCart()
  let shippingOptions: StoreCartShippingOption[] = []

  if (cart) {
    const { shipping_options } = await listCartOptions()

    shippingOptions = shipping_options
  }
  const cartItems =
    cart?.items?.map((item) => {
      console.log("🔍 Layout - Server cart item unit_price:", {
        id: item.id,
        title: item.title,
        unit_price: item.unit_price,
        unit_price_type: typeof item.unit_price,
        total: item.total,
      })
      // Check if unit_price is already in major units or minor units
      // If unit_price > 10000, likely in minor units (paise), divide by 100
      // Otherwise, it's already in major units (rupees)
      const price = item.unit_price > 10000 ? item.unit_price / 100 : item.unit_price

      // Check if this is a bundle item using metadata
      const metadata = item?.metadata as Record<string, unknown> | null
      const isBundle = !!metadata?.["_bundle_id"]

      // Get variant title if available and construct name with variant info
      const variantTitle = formatSummaryVariant(item)

      // For bundle items, use bundle title from metadata, otherwise use product title
      let displayName: string
      let displayImage: string | null | undefined

      if (isBundle && metadata?.["_bundle_title"]) {
        displayName = metadata["_bundle_title"] as string
        displayImage = metadata["_bundle_image"] as string | undefined
      } else {
        const productTitle = item.product_title || item.title
        displayName = variantTitle ? `${productTitle} (${variantTitle})` : productTitle
        displayImage = item.thumbnail
      }

      return {
        id: item.id,
        name: displayName,
        price: price,
        quantity: item.quantity,
        image: displayImage,
        product_id: item?.product_id,
        variant_id: item?.variant_id,
        handle: (item as any).product?.handle,
        metadata: item?.metadata,
      }
    }) || []

  return (
    <>
      {/* <Nav  cartItems={cartItems}
        /> */}
      {customer && cart && <CartMismatchBanner customer={customer} cart={cart} />}

      {cart && (
        <FreeShippingPriceNudge variant="popup" cart={cart} shippingOptions={shippingOptions} />
      )}
      <AuthProvider customer={customer}>
        <LedgerProvider>
          <GiftProvider>
            <CartItemsProvider initialCartItems={cartItems}>
              {props.children}
              <Footer />
              <ScrollIndicator />
            </CartItemsProvider>
          </GiftProvider>
        </LedgerProvider>
      </AuthProvider>
    </>
  )
}
