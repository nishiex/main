// ── SEO Tools Shared Utilities ──────────────────────────────────────────────
// Handles API calls + error normalisation for SEMrush and Ahrefs integrations.

// ── Error Classifier ────────────────────────────────────────────────────────
export function classifyApiError(err, provider = '') {
  if (!navigator.onLine) {
    return { code: 'OFFLINE', message: 'You appear to be offline. Check your internet connection and try again.' }
  }
  if (err?.name === 'AbortError') {
    return { code: 'TIMEOUT', message: 'The request timed out. The API may be slow — please try again.' }
  }
  const status = err?.status ?? err?.response?.status
  if (status === 401 || status === 403) {
    return {
      code: 'AUTH',
      message: `Invalid or expired ${provider} API key. Please check your key in the settings above and try again.`,
    }
  }
  if (status === 402) {
    return {
      code: 'QUOTA',
      message: `Your ${provider} plan has run out of API credits for this period. Upgrade your plan or wait for the next billing cycle.`,
    }
  }
  if (status === 429) {
    return {
      code: 'RATE_LIMIT',
      message: `${provider} rate limit reached. Please wait a moment before running another request.`,
    }
  }
  if (status === 400) {
    return { code: 'BAD_REQUEST', message: `Invalid request parameters sent to ${provider}. Please check the domain and try again.` }
  }
  if (status === 404) {
    return { code: 'NOT_FOUND', message: `${provider} could not find data for this domain. Make sure it is spelled correctly.` }
  }
  if (status >= 500) {
    return { code: 'SERVER', message: `${provider} servers are experiencing issues (${status}). Please try again shortly.` }
  }
  if (err?.message?.toLowerCase().includes('cors') || err?.message?.toLowerCase().includes('network')) {
    return {
      code: 'CORS',
      message: `Could not reach the ${provider} API directly from the browser due to CORS restrictions. ` +
        `Use a backend proxy or the ${provider} browser extension for live data. Sample data is shown below.`,
    }
  }
  return { code: 'UNKNOWN', message: err?.message || `An unexpected error occurred while contacting ${provider}.` }
}

// ── Severity helpers ─────────────────────────────────────────────────────────
export const SEV = {
  critical: { label: 'Critical', color: '#ff6b6b', bg: 'rgba(255,107,107,0.1)', border: 'rgba(255,107,107,0.3)' },
  warning:  { label: 'Warning',  color: '#FFB800', bg: 'rgba(255,184,0,0.1)',   border: 'rgba(255,184,0,0.3)'   },
  info:     { label: 'Info',     color: '#0066FF', bg: 'rgba(106,180,232,0.1)', border: 'rgba(106,180,232,0.3)' },
  good:     { label: 'Good',     color: '#4ade80', bg: 'rgba(74,222,128,0.1)',  border: 'rgba(74,222,128,0.3)'  },
}

export function severityOf(score, thresholds = { good: 80, warning: 60 }) {
  if (score >= thresholds.good)    return 'good'
  if (score >= thresholds.warning) return 'warning'
  return 'critical'
}

// ── SEMrush API helpers ──────────────────────────────────────────────────────
const SEMRUSH_BASE = 'https://api.semrush.com'

export async function semrushFetch(apiKey, type, params = {}) {
  const qs = new URLSearchParams({ key: apiKey, type, export_format: 'json', ...params })
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 12000)
  try {
    const res = await fetch(`${SEMRUSH_BASE}/?${qs}`, { signal: controller.signal })
    clearTimeout(timer)
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`)
      err.status = res.status
      throw err
    }
    return await res.json()
  } catch (err) {
    clearTimeout(timer)
    throw err
  }
}

// ── Ahrefs API helpers ───────────────────────────────────────────────────────
const AHREFS_BASE = 'https://api.ahrefs.com/v3'

export async function ahrefsFetch(apiKey, endpoint, params = {}) {
  const qs = new URLSearchParams(params)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 12000)
  try {
    const res = await fetch(`${AHREFS_BASE}/${endpoint}?${qs}`, {
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: controller.signal,
    })
    clearTimeout(timer)
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`)
      err.status = res.status
      throw err
    }
    return await res.json()
  } catch (err) {
    clearTimeout(timer)
    throw err
  }
}

// ── Demo / fallback data ─────────────────────────────────────────────────────
export function semrushDemoData(domain) {
  return {
    domain,
    organicTraffic:   Math.floor(Math.random() * 80000) + 5000,
    organicKeywords:  Math.floor(Math.random() * 12000) + 500,
    authorityScore:   Math.floor(Math.random() * 40) + 30,
    backlinks:        Math.floor(Math.random() * 5000) + 200,
    errors: [
      { type: 'Broken Links',         count: Math.floor(Math.random() * 20) + 1,  severity: 'critical', desc: 'Pages with outbound 404 links' },
      { type: 'Missing Title Tags',   count: Math.floor(Math.random() * 15) + 1,  severity: 'critical', desc: 'Pages missing <title> element' },
      { type: 'Duplicate Meta Desc',  count: Math.floor(Math.random() * 10) + 1,  severity: 'warning',  desc: 'Pages sharing identical meta descriptions' },
      { type: 'Missing Alt Text',     count: Math.floor(Math.random() * 25) + 5,  severity: 'warning',  desc: 'Images without alt attributes' },
      { type: 'Slow Page Speed',      count: Math.floor(Math.random() * 8)  + 1,  severity: 'warning',  desc: 'Pages with LCP > 2.5 s' },
      { type: 'Missing Canonical',    count: Math.floor(Math.random() * 12) + 1,  severity: 'warning',  desc: 'Pages without canonical tag' },
      { type: 'Missing H1',           count: Math.floor(Math.random() * 6)  + 1,  severity: 'critical', desc: 'Pages with no H1 heading' },
      { type: 'Thin Content',         count: Math.floor(Math.random() * 10) + 1,  severity: 'info',     desc: 'Pages with fewer than 300 words' },
      { type: 'Non-HTTPS Resources',  count: Math.floor(Math.random() * 4),        severity: 'warning',  desc: 'Mixed-content resources loaded over HTTP' },
      { type: 'Long URLs',            count: Math.floor(Math.random() * 8),        severity: 'info',     desc: 'URLs exceeding 115 characters' },
    ],
    topKeywords: [
      { keyword: `${domain.split('.')[0]} pricing`,  position: Math.ceil(Math.random() * 10), volume: Math.floor(Math.random() * 3000) + 100 },
      { keyword: `${domain.split('.')[0]} review`,   position: Math.ceil(Math.random() * 15), volume: Math.floor(Math.random() * 2000) + 100 },
      { keyword: `best ${domain.split('.')[0]}`,     position: Math.ceil(Math.random() * 20), volume: Math.floor(Math.random() * 1500) + 100 },
      { keyword: `${domain.split('.')[0]} features`, position: Math.ceil(Math.random() * 12), volume: Math.floor(Math.random() * 1000) + 100 },
      { keyword: `${domain.split('.')[0]} vs`,       position: Math.ceil(Math.random() * 18), volume: Math.floor(Math.random() * 800)  + 100 },
    ],
  }
}

export function ahrefsDemoData(domain) {
  return {
    domain,
    domainRating:     Math.floor(Math.random() * 40) + 20,
    urlRating:        Math.floor(Math.random() * 30) + 15,
    backlinks:        Math.floor(Math.random() * 8000) + 300,
    referringDomains: Math.floor(Math.random() * 800)  + 50,
    organicTraffic:   Math.floor(Math.random() * 60000) + 3000,
    errors: [
      { type: 'Broken Backlinks',       count: Math.floor(Math.random() * 30) + 2,  severity: 'critical', desc: 'External sites linking to your 404 pages' },
      { type: 'Nofollow Referring Domains', count: Math.floor(Math.random() * 40) + 10, severity: 'info', desc: 'Domains sending only nofollow links' },
      { type: 'Lost Backlinks (30d)',    count: Math.floor(Math.random() * 20) + 1,  severity: 'warning',  desc: 'Backlinks removed or broken in last 30 days' },
      { type: 'Low DR Referring Domains', count: Math.floor(Math.random() * 60) + 10, severity: 'info',   desc: 'Links from domains with DR < 10' },
      { type: 'Redirect Chains',         count: Math.floor(Math.random() * 8)  + 1,  severity: 'warning',  desc: 'Backlinks pointing to redirected URLs' },
      { type: 'Anchors: Over-Optimised', count: Math.floor(Math.random() * 5),        severity: 'warning',  desc: 'Exact-match anchor text overuse' },
      { type: 'Orphan Pages',            count: Math.floor(Math.random() * 15) + 1,  severity: 'warning',  desc: 'Pages with no internal links pointing to them' },
      { type: 'Disavowed Links',         count: Math.floor(Math.random() * 10),       severity: 'info',     desc: 'Links in your disavow file' },
    ],
    topBacklinks: [
      { url: `https://example.com/post-about-${domain.split('.')[0]}`, dr: Math.ceil(Math.random() * 60) + 20, traffic: Math.floor(Math.random() * 10000) },
      { url: `https://news-site.com/${domain.split('.')[0]}-featured`,  dr: Math.ceil(Math.random() * 50) + 30, traffic: Math.floor(Math.random() * 8000)  },
      { url: `https://blog.io/top-tools`,                               dr: Math.ceil(Math.random() * 70) + 10, traffic: Math.floor(Math.random() * 5000)  },
      { url: `https://directory.com/${domain.split('.')[0]}`,           dr: Math.ceil(Math.random() * 40) + 10, traffic: Math.floor(Math.random() * 3000)  },
      { url: `https://review-hub.com/compare`,                          dr: Math.ceil(Math.random() * 55) + 15, traffic: Math.floor(Math.random() * 2000)  },
    ],
  }
}
