const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
function load(file, imports = {}, env = {}, runtime = {}) {
  const exports = {}
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
  }).outputText
  vm.runInNewContext(code, { exports, require: name => imports[name] || require(name),
    process: { env }, console, URL, Headers, crypto: require('node:crypto').webcrypto, ...runtime })
  return exports
}
async function main() {
  const urls = load('src/lib/util/storefront-url.ts')
  assert.equal(urls.localizeHref(undefined, 'in'), '#')
  assert.equal(urls.localizeHref('/undefined', 'in'), '#')
  assert.equal(urls.localizeHref('/inundefined/journal', 'in'), '/in/journal')
  assert.equal(urls.localizeHref('/in', 'in'), '/in')
  assert.equal(urls.localizeHref('/us/journal', 'in'), '/us/journal')
  assert.equal(urls.localizeHref('/journal', 'in'), '/in/journal')
  for (const href of ['#section', 'mailto:hello@jardinbotanica.com', 'https://example.com', '//example.com']) assert.equal(urls.localizeHref(href, 'in'), href)
  const nextServer = require('next/server')
  const middleware = load('src/middleware.ts', { 'next/server': nextServer, './lib/util/storefront-url': urls }, {
    NODE_ENV: 'production', MEDUSA_BACKEND_URL: 'http://backend',
  }, { fetch: async () => ({ ok: true, json: async () => ({ regions: [
    { id: 'india', countries: [{ iso_2: 'in' }] }, { id: 'usa', countries: [{ iso_2: 'us' }] },
  ] }) }) })
  const request = (path, headers = {}) => middleware.middleware(new nextServer.NextRequest('https://www.jardinbotanica.com' + path, { headers }))
  for (const geo of ['US', 'IN', 'GB']) {
    const response = await request('/products/santal-pepper?utm_source=test', { 'x-vercel-ip-country': geo })
    assert.equal(response.status, 308)
    assert.equal(response.headers.get('location'), 'https://www.jardinbotanica.com/in/products/santal-pepper?utm_source=test')
  }
  for (const path of ['/in', '/us/products/candle', '/in/cart', '/in/account/orders', '/in/checkout', '/in/reset-password']) {
    for (const cookie of ['', '_medusa_cache_id=cache; _medusa_cart_id=cart']) {
      const response = await request(path, { cookie })
      assert.equal(response.status, 200)
      assert.equal(response.headers.get('location'), null)
      assert.equal(response.headers.get('x-middleware-request-x-current-path'), path)
      if (urls.isUtilityPath(path)) assert.equal(response.headers.get('x-robots-tag'), 'noindex, follow')
      if (!cookie) assert.match(response.headers.get('x-middleware-request-cookie'), /_medusa_cache_id=/)
    }
  }
  for (const [bad, good] of [['/inundefined', '/in'], ['/inundefined/journal?a=1', '/in/journal?a=1']]) {
    const response = await request(bad)
    assert.equal(response.status, 308)
    assert.equal(response.headers.get('location'), 'https://www.jardinbotanica.com' + good)
  }
  const journal = load('src/lib/util/journal-url.ts')
  assert.equal(journal.resolveLegacyJournalSlug('on-wax-rooms-and-scent'), 'on-wax-rooms-and-scent-home-fragrance-guide')
  assert.equal(journal.getJournalPath(undefined), '#')
  const base = { getSEOBaseURL: () => 'https://www.jardinbotanica.com' }
  const pages = load('src/lib/seo-pages.ts')
  const metadata = load('src/lib/seo.ts')
  let currentPath = '/in/the-lab?utm_source=test'
  const layout = load('src/app/[countryCode]/layout.tsx', {
    '@lib/util/storefront-url': urls, '@lib/util/env': base, '@lib/seo-pages': pages, '@lib/seo': metadata,
    '@lib/sanity': { getPageSEOSanity: async () => ({ metaTitle: 'Supplied SEO title', metaDescription: 'Supplied description' }) },
    'next/headers': { headers: async () => new Headers({ 'x-current-path': currentPath }) },
    '@modules/common/components/json-ld': {},
  })
  const meta = await layout.generateMetadata({ params: Promise.resolve({ countryCode: 'in' }) })
  assert.equal(meta.title, 'Supplied SEO title')
  assert.equal(meta.alternates.canonical, 'https://www.jardinbotanica.com/in/the-lab')
  currentPath = '/in/accounts'
  const utilityMeta = await layout.generateMetadata({ params: Promise.resolve({ countryCode: 'in' }) })
  assert.equal(utilityMeta.robots.index, false)
  assert.equal(utilityMeta.alternates.canonical, null)
  let offsets = []
  const sitemap = load('src/app/sitemap.ts', {
    '@lib/config': { sdk: { client: { fetch: async (_, options) => {
      offsets.push(options.query.offset)
      return { products: Array.from({ length: options.query.offset ? 1 : 100 }, (_, i) => ({ handle: 'candle-' + (options.query.offset + i) })), count: 101 }
    } } } },
    '@lib/seo-pages': pages, '@lib/util/env': base, '@lib/util/storefront-url': urls, '@lib/util/journal-url': journal,
    '../sanity/lib/client': { client: { fetch: async () => [{ slug: 'published-story', category: 'Spaces' }] } },
  })
  const entries = await sitemap.default()
  assert.deepEqual(offsets, [0, 100])
  assert(entries.some(e => e.url.endsWith('/products/candle-100')))
  assert(entries.some(e => e.url.endsWith('/journal/spaces/published-story')))
  assert(!entries.some(e => /account|checkout|cart|undefined|\/blogs\//.test(e.url)))
  const schema = load('src/lib/structured-data.ts')
  const product = schema.productStructuredData({ title: 'Candle', images: [], variants: [{ manage_inventory: true, inventory_quantity: 0, calculated_price: { calculated_amount: 1800, currency_code: 'inr' } }] }, 'https://www.jardinbotanica.com/in/products/candle')
  assert.equal(product.offers[0].price, 1800)
  assert.equal(product.offers[0].priceCurrency, 'INR')
  assert.equal(product.offers[0].availability, 'https://schema.org/OutOfStock')
  assert(!schema.serializeJsonLd({ name: '</script><script>alert(1)</script>' }).includes('<'))
  console.log('PASS: stable country redirects, cookie-free requests, malformed links, noindex, CMS metadata, canonical URLs, paginated sitemap, journal aliases, safe JSON-LD and actual prices')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
