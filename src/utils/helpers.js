/**
 * Calculate days between a date string and today.
 */
export function dateToDaysAgo(dateStr, today = new Date()) {
  if (!dateStr) return null
  const date = new Date(dateStr)
  if (isNaN(date)) return null
  return Math.max(0, Math.floor((today - date) / (24 * 60 * 60 * 1000)))
}

/**
 * Classify content freshness from daysAgo.
 */
export function calculateFreshness(daysAgo) {
  if (daysAgo === null) return 'Unknown'
  if (daysAgo < 30) return 'Fresh'
  if (daysAgo < 90) return 'Aging'
  return 'Stale'
}

/**
 * Detect page type from a URL path.
 * Tailored to rozper.com's URL structure.
 */
export function detectPageType(url) {
  try {
    const path = new URL(url).pathname.toLowerCase()

    if (path.includes('/blog/') || path.includes('/news/') || path.startsWith('/blog')) return 'blog'
    if (path.includes('/product') || path.includes('/feature') || path.includes('/pricing')) return 'product'
    if (
      path.includes('/solution') ||
      path.includes('/industry') ||
      path.includes('/use-case')
    ) return 'solution'
    if (
      path.includes('/resource') ||
      path.includes('/guide') ||
      path.includes('/whitepaper') ||
      path.includes('/ebook') ||
      path.includes('/case-study')
    ) return 'resource'
    if (path === '/' || path === '') return 'landing'
    // Short top-level paths are likely landing pages
    const segments = path.replace(/^\//, '').split('/').filter(Boolean)
    if (segments.length <= 2) return 'landing'
    return 'other'
  } catch {
    return 'other'
  }
}

/**
 * Derive a human-readable category from a URL.
 */
export function deriveCategoryFromUrl(url) {
  try {
    const segments = new URL(url).pathname
      .replace(/^\//, '')
      .split('/')
      .filter(Boolean)

    if (segments.length === 0) return 'Homepage'
    const top = segments[0]
      .split('-')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')

    if (segments.length > 1) {
      const sub = segments[1]
        .split('-')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
      return `${top} › ${sub}`
    }
    return top
  } catch {
    return 'Other'
  }
}

/**
 * Derive a short top-level section from a URL for grouping.
 */
export function deriveSection(url) {
  try {
    const segments = new URL(url).pathname
      .replace(/^\//, '')
      .split('/')
      .filter(Boolean)
    if (segments.length === 0) return 'Homepage'
    return segments[0]
      .split('-')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  } catch {
    return 'Other'
  }
}

/**
 * Derive a short label for a sitemap source URL.
 */
export function sitemapLabel(sitemapUrl) {
  try {
    const path = new URL(sitemapUrl).pathname
    // Strip leading slash and .xml extension
    return path.replace(/^\//, '').replace(/\.xml$/, '') || 'sitemap'
  } catch {
    return sitemapUrl
  }
}

/**
 * Export an array of page objects to a CSV file download.
 */
export function exportCSV(pages, filename) {
  const headers = ['URL', 'Type', 'Section', 'Last Modified', 'Freshness', 'Priority', 'Change Freq', 'Sitemap Source']
  const rows = pages.map(p => [
    p.url,
    p.type,
    p.section,
    p.lastModified || '',
    p.freshness,
    p.priority || '',
    p.changefreq || '',
    p.source || '',
  ])
  let csv = headers.join(',') + '\n'
  rows.forEach(row => {
    csv += row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',') + '\n'
  })
  const blob = new Blob([csv], { type: 'text/csv' })
  const url2 = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url2
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url2)
}

/**
 * Map raw sitemap entries into normalized page objects.
 */
export function normalizeEntries(entries) {
  const today = new Date()
  return entries.map((entry, i) => {
    const url = entry.loc
    const type = detectPageType(url)
    const section = deriveSection(url)
    const daysAgo = dateToDaysAgo(entry.lastmod, today)
    const freshness = calculateFreshness(daysAgo)
    return {
      id: i,
      url,
      type,
      section,
      lastModified: entry.lastmod ? entry.lastmod.split('T')[0] : '',
      daysAgo,
      freshness,
      priority: entry.priority || '',
      changefreq: entry.changefreq || '',
      source: sitemapLabel(entry.source),
      sourceUrl: entry.source,
    }
  })
}
