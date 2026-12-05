// Run against a production build or deployment: node scripts/check-seo-http.cjs http://localhost:8017
const assert = require('node:assert/strict')
const origin = process.argv[2] || 'http://localhost:8017'
async function request(path, options = {}) {
  const response = await fetch(new URL(path, origin), { redirect: 'manual', headers: { 'user-agent': 'Googlebot' }, signal: AbortSignal.timeout(180000), ...options })
  const body = await response.text()
  console.log(`${response.status} ${path} ${response.headers.get('location') || ''}`)
  return { response, body }
}
async function main() {
  const root = await request('/?utm_source=seo-check')
  assert.equal(root.response.status, 308)
  assert.equal(new URL(root.response.headers.get('location'), origin).pathname, '/in')
  assert.equal(new URL(root.response.headers.get('location'), origin).search, '?utm_source=seo-check')
  const malformed = await request('/inundefined/journal?utm_source=seo-check')
  assert.equal(malformed.response.status, 308)
  assert.equal(new URL(malformed.response.headers.get('location'), origin).pathname, '/in/journal')
  const robots = await request('/robots.txt')
  assert.equal(robots.response.status, 200)
  assert.match(robots.body, /Sitemap: https:\/\/www\.jardinbotanica\.com\/sitemap.xml/)
  const sitemap = await request('/sitemap.xml')
  assert.equal(sitemap.response.status, 200)
  assert.match(sitemap.body, /<urlset/)
  assert(!/\/account|\/cart|\/checkout|undefined|app\.jardinbotanica/.test(sitemap.body))
  for (const path of ['/in', '/in/the-lab', '/in/home-creations', '/in/candles', '/in/body-hands', '/in/journal', '/in/help-and-faqs', '/in/products/santal-pepper', '/in/products/oud-waters', '/in/products/cedarwood-rose', '/in/products/saffron-amberwood', '/in/journal/spaces/on-wax-rooms-and-scent-home-fragrance-guide']) {
    const { response, body } = await request(path)
    assert.equal(response.status, 200)
    const head = body.split('</head>')[0]
    const canonical = [...head.matchAll(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"[^>]*>/g)]
    assert.equal(canonical.length, 1, 'One canonical in initial head: ' + path)
    assert.equal(canonical[0][1], 'https://www.jardinbotanica.com' + path)
    assert.match(head, /<title>[^<]+<\/title>/)
    assert.match(head, /<meta name="description" content="[^"]+"/)
    if (path === '/in/the-lab') {
      assert.match(head, /About Jardin Botanica \| The Botanist/)
      assert.equal((body.match(/<h1\b/g) || []).length, 1)
      for (const heading of ['The Idea of a Lab', 'A Living Study', 'A Note from the Founder']) assert(body.includes(heading))
      for (const match of body.matchAll(/<h[12][^>]*>(.*?)<\/h[12]>/gs)) assert.notEqual(match[1].replace(/<[^>]+>/g, '').trim(), '|')
    }
    const schemas = [...body.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]))
    assert(schemas.some(s => s['@graph']?.some(n => n['@type'] === 'OnlineStore')))
    if (path.includes('/products/')) {
      const product = schemas.find(s => s['@type'] === 'Product')
      assert(product && product.offers.length)
      assert(product.offers.every(o => o.price === 1800 && o.priceCurrency === 'INR'))
      // Saffron currently has no separate pageSeo record; its product copy is the fallback.
      assert.ok(head.includes(path.endsWith('/saffron-amberwood') ? 'Saffron Amberwood | Jardin Botanica' : 'Scented Candle | Jardin Botanica'), 'Expected product/CMS title: ' + path)
    }
  }
  for (const path of ['/in/accounts', '/in/cart', '/in/reset-password']) {
    const { response, body } = await request(path)
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, follow')
    assert.match(body, /<meta name="robots" content="noindex, follow"/)
  }
  const account = await request('/in/account/orders')
  assert([307, 308].includes(account.response.status))
  assert.match(account.response.headers.get('location'), /\/in\/accounts\?/)
  const legacy = await request('/in/blogs/template-2/on-wax-rooms-and-scent')
  assert.equal(legacy.response.status, 308)
  assert.match(legacy.response.headers.get('location'), /\/in\/journal\/spaces\/on-wax-rooms-and-scent-home-fragrance-guide$/)
  const missing = await request('/in/seo-check-nonexistent-page')
  assert.equal(missing.response.status, 404)
  console.log('PASS: initial Googlebot HTML, titles, descriptions, canonicals, complete headings, JSON-LD, four PDPs, private account redirect, utility noindex, sitemap and legacy redirects')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
