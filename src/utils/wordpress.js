/**
 * WordPress REST API fetcher
 *
 * Public endpoints (posts, pages) need NO authentication — WordPress serves
 * them to anyone. Sending a wrong auth header causes WP to 500 the whole
 * request, so we intentionally omit auth on the public fetch.
 *
 * Auth (Application Password) is only used for drafts/private content.
 * All requests go via the Vite proxy (/wp-json → https://www.rozper.com).
 */

const PER_PAGE = 100
const FIELDS   = 'id,date,modified,slug,status,type,link,title,excerpt'

function buildHeaders(auth) {
  if (auth && auth.username && auth.password) {
    // Strip spaces from app password — WP does this server-side too
    const pass = auth.password.replace(/\s/g, '')
    return {
      'Authorization': 'Basic ' + btoa(`${auth.username}:${pass}`),
    }
  }
  return {}
}

// ── Public fetch (NO auth) ───────────────────────────────────────────────────

async function fetchPublicPage(endpoint, page) {
  const url = `/wp-json/wp/v2/${endpoint}?per_page=${PER_PAGE}&page=${page}&_fields=${FIELDS}&status=publish`
  const res = await fetch(url)
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status}${text ? ' — ' + text.slice(0, 120) : ''}`)
  }
  const totalPages = parseInt(res.headers.get('X-WP-TotalPages') || '1', 10)
  const items      = await res.json()
  return { items, totalPages }
}

async function fetchAllPublicItems(endpoint, onProgress) {
  const { items: firstItems, totalPages } = await fetchPublicPage(endpoint, 1)
  const allItems = [...firstItems]
  if (onProgress) onProgress(endpoint, 1, totalPages)

  for (let page = 2; page <= totalPages; page++) {
    const { items } = await fetchPublicPage(endpoint, page)
    allItems.push(...items)
    if (onProgress) onProgress(endpoint, page, totalPages)
  }

  return allItems
}

// ── Authenticated fetch (drafts/private only) ────────────────────────────────

async function fetchAuthPage(endpoint, page, auth) {
  const url = `/wp-json/wp/v2/${endpoint}?per_page=${PER_PAGE}&page=${page}&_fields=${FIELDS}`
  const res = await fetch(url, { headers: buildHeaders(auth) })
  if (!res.ok) return { items: [], totalPages: 1 }
  const totalPages = parseInt(res.headers.get('X-WP-TotalPages') || '1', 10)
  const items      = await res.json()
  return { items, totalPages }
}

// ── Normalize ────────────────────────────────────────────────────────────────

function normalizeWpItem(item) {
  const url          = item.link || ''
  const lastModified = item.modified ? item.modified.split('T')[0] : ''
  const today        = new Date()
  const daysAgo      = lastModified
    ? Math.max(0, Math.floor((today - new Date(lastModified)) / 86400000))
    : null
  const freshness    =
    daysAgo === null ? 'Unknown' : daysAgo < 30 ? 'Fresh' : daysAgo < 90 ? 'Aging' : 'Stale'

  const title  = item.title?.rendered?.replace(/<[^>]+>/g, '').trim() || ''
  const status = item.status || 'publish'

  return {
    id:          `wp-${item.id}`,
    url,
    type:        item.type === 'post' ? 'blog' : 'landing',
    section:     item.type === 'post' ? 'Blog' : 'Pages',
    lastModified,
    daysAgo,
    freshness,
    priority:    '',
    changefreq:  '',
    source:      'wordpress-api',
    sourceUrl:   url,
    // Canonical fields (used by DraftsPrivate, UrlTable, DetailPanel, etc.)
    title,
    status,
    // Legacy aliases kept for backwards compat
    wpTitle:     title,
    wpExcerpt:   item.excerpt?.rendered?.replace(/<[^>]+>/g, '').trim() || '',
    wpStatus:    status,
  }
}

// ── Public API: test reachability (no auth required) ─────────────────────────

/**
 * Ping the public REST API to confirm it is reachable.
 * Returns { ok, count } — no auth needed.
 */
export async function testConnection() {
  const res = await fetch('/wp-json/wp/v2/posts?per_page=1&_fields=id')
  console.log('[WP testConnection] status:', res.status)
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    let msg = `API unreachable (HTTP ${res.status})`
    try {
      const j = JSON.parse(text)
      if (j.message) msg = j.message.replace(/<[^>]+>/g, '').trim()
    } catch { /* use default */ }
    throw new Error(msg)
  }
  const total = parseInt(res.headers.get('X-WP-Total') || '0', 10)
  return { ok: true, count: total }
}

// ── Main export: fetch all published posts + pages ───────────────────────────

/**
 * Fetch all published posts and pages — NO auth required.
 * onProgress(endpoint, page, totalPages)
 * Returns { entries, errors }
 */
export async function fetchWordPressContent(siteUrl, _auth, onProgress) {
  // siteUrl / _auth kept for API compat — requests always go via proxy, no auth needed
  const errors     = []
  const allEntries = []

  for (const endpoint of ['posts', 'pages']) {
    try {
      const items = await fetchAllPublicItems(endpoint, onProgress)
      items.forEach(item => allEntries.push(normalizeWpItem(item)))
    } catch (err) {
      errors.push({ endpoint, message: err.message })
    }
  }

  return { entries: allEntries, errors }
}

// ── Drafts & private (auth required) ─────────────────────────────────────────

/**
 * Fetch draft and private posts/pages — requires valid Application Password.
 * Returns { results, authError } — authError is null on success, string on failure.
 * Paginates through all pages of results.
 */
export async function fetchDraftsAndPrivate({ username, appPassword }) {
  if (!username || !appPassword) {
    return { results: [], authError: 'No credentials set. Add username and Application Password in credentials.js.' }
  }

  const auth    = { username, password: appPassword }
  const headers = buildHeaders(auth)
  const results = []
  let   authError = null

  for (const endpoint of ['posts', 'pages']) {
    for (const status of ['draft', 'private']) {
      try {
        const url1 = `/wp-json/wp/v2/${endpoint}?per_page=${PER_PAGE}&page=1&status=${status}&_fields=${FIELDS}`
        const res1 = await fetch(url1, { headers })

        if (!res1.ok) {
          // Capture the WP error once and stop trying
          if (!authError) {
            const text = await res1.text().catch(() => '')
            console.warn(`[WP drafts] ${endpoint}/${status} → HTTP ${res1.status}`, text)
            try {
              const j = JSON.parse(text)
              const msg = (j.message || '').replace(/<[^>]+>/g, '').trim()
              authError = `[${j.code || res1.status}] ${msg || 'Authentication failed'}`
            } catch {
              authError = `HTTP ${res1.status} — authentication failed`
            }
          }
          continue
        }

        const totalPages = parseInt(res1.headers.get('X-WP-TotalPages') || '1', 10)
        const items1     = await res1.json()
        items1.forEach(item => results.push(normalizeWpItem(item)))

        for (let page = 2; page <= totalPages; page++) {
          const urlN = `/wp-json/wp/v2/${endpoint}?per_page=${PER_PAGE}&page=${page}&status=${status}&_fields=${FIELDS}`
          const resN = await fetch(urlN, { headers })
          if (!resN.ok) break
          const itemsN = await resN.json()
          itemsN.forEach(item => results.push(normalizeWpItem(item)))
        }
      } catch (err) {
        if (!authError) authError = err.message
      }
    }
  }

  return { results, authError }
}
