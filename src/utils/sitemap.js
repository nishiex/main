/**
 * Sitemap fetcher and parser for Rozper.com
 * Uses Vite dev proxy (/sitemap-proxy) to avoid CORS issues during development.
 * For production builds, provide a CORS-capable backend or update the base URL.
 */

const PROXY_BASE = '/sitemap-proxy'
const FALLBACK_PROXY = 'https://api.allorigins.win/raw?url='

/**
 * Fetch XML via Vite proxy (dev) or allorigins fallback (prod).
 */
async function fetchXml(url) {
  // Try Vite dev proxy first
  try {
    const proxyUrl = url.replace('https://www.rozper.com', PROXY_BASE)
    const res = await fetch(proxyUrl, { cache: 'no-store' })
    if (res.ok) return await res.text()
  } catch {
    // Proxy not available (production build) — fall through to allorigins
  }

  // Fallback: allorigins CORS proxy
  const fallbackUrl = `${FALLBACK_PROXY}${encodeURIComponent(url)}`
  const res = await fetch(fallbackUrl)
  if (!res.ok) throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`)
  return await res.text()
}

/**
 * Parse an XML string with DOMParser.
 */
function parseXml(xmlText) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xmlText, 'application/xml')
  const parseError = doc.querySelector('parsererror')
  if (parseError) throw new Error('Invalid XML: ' + parseError.textContent.slice(0, 120))
  return doc
}

/**
 * Fetch and parse the sitemap index, returning child sitemap URLs.
 */
export async function fetchSitemapIndex(indexUrl) {
  const xml = await fetchXml(indexUrl)
  const doc = parseXml(xml)
  const locs = Array.from(doc.querySelectorAll('sitemap > loc'))
  return locs.map(el => el.textContent.trim())
}

/**
 * Fetch a single sitemap file and return URL entries.
 */
export async function fetchSitemapUrls(sitemapUrl) {
  const xml = await fetchXml(sitemapUrl)
  const doc = parseXml(xml)
  const urlNodes = Array.from(doc.querySelectorAll('url'))

  return urlNodes.map(node => {
    const loc = node.querySelector('loc')?.textContent.trim() || ''
    const lastmod = node.querySelector('lastmod')?.textContent.trim() || ''
    const changefreq = node.querySelector('changefreq')?.textContent.trim() || ''
    const priority = node.querySelector('priority')?.textContent.trim() || ''
    return { loc, lastmod, changefreq, priority, source: sitemapUrl }
  })
}

/**
 * Fetch the full sitemap index + all child sitemaps.
 * Returns { entries, childSitemaps, errors }
 * onProgress(loaded, total, currentUrl) called after each child fetch.
 */
export async function fetchAllSitemapEntries(indexUrl, onProgress) {
  const errors = []

  // Step 1: fetch index
  let childSitemaps = []
  try {
    childSitemaps = await fetchSitemapIndex(indexUrl)
  } catch (err) {
    // Maybe it's a direct sitemap, not an index
    try {
      const entries = await fetchSitemapUrls(indexUrl)
      return { entries, childSitemaps: [indexUrl], errors }
    } catch (err2) {
      throw new Error(`Cannot load sitemap index: ${err.message}`)
    }
  }

  if (childSitemaps.length === 0) {
    throw new Error('Sitemap index has no child sitemaps.')
  }

  // Step 2: fetch each child sitemap in parallel (batch of 5)
  const allEntries = []
  const BATCH = 5
  for (let i = 0; i < childSitemaps.length; i += BATCH) {
    const batch = childSitemaps.slice(i, i + BATCH)
    const results = await Promise.allSettled(batch.map(url => fetchSitemapUrls(url)))
    results.forEach((result, j) => {
      const url = batch[j]
      if (result.status === 'fulfilled') {
        allEntries.push(...result.value)
      } else {
        errors.push({ url, message: result.reason?.message || 'Unknown error' })
      }
      if (onProgress) onProgress(i + j + 1, childSitemaps.length, url)
    })
  }

  return { entries: allEntries, childSitemaps, errors }
}
