import { useState, useEffect } from 'react'

// ── Read-only meta field with char count ──────────────────────────────────────
function MetaDisplay({ label, value, ideal, max }) {
  const len = value?.length ?? 0

  const color = len === 0
    ? '#9CA3AF'
    : len < ideal[0]
      ? '#FFB800'
      : len <= ideal[1]
        ? '#4ade80'
        : len <= max
          ? '#FFB800'
          : '#ff6b6b'

  const hint = len === 0
    ? `Ideal ${ideal[0]}–${ideal[1]} chars`
    : len < ideal[0]
      ? 'Too short'
      : len <= ideal[1]
        ? 'Good length'
        : len <= max
          ? 'Getting long'
          : 'Too long'

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <div className="detail-label" style={{ marginBottom: 0 }}>{label}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, color, fontWeight: 600 }}>{hint}</span>
          <span style={{
            fontSize: 12, fontWeight: 700,
            color,
            background: `${color}18`,
            padding: '1px 7px',
            borderRadius: 4,
            minWidth: 32,
            textAlign: 'center',
          }}>
            {len}
          </span>
        </div>
      </div>

      <div style={{
        background: '#F5F7FB',
        border: `1px solid ${
          len === 0 ? '#E2E8F0'
          : len >= ideal[0] && len <= ideal[1] ? 'rgba(74,222,128,0.25)'
          : len > max ? 'rgba(255,107,107,0.3)'
          : '#E2E8F0'
        }`,
        borderRadius: 4,
        padding: '8px 10px',
        fontSize: 13,
        color: len === 0 ? '#9CA3AF' : '#333344',
        lineHeight: 1.5,
        wordBreak: 'break-word',
        minHeight: 36,
      }}>
        {value || <span style={{ color: '#9CA3AF', fontStyle: 'italic' }}>Not found</span>}
      </div>

      <div style={{ height: 3, background: '#E2E8F0', borderRadius: 2, marginTop: 6, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${Math.min(100, len === 0 ? 0 : (len / max) * 100)}%`,
          background: color,
          borderRadius: 2,
          transition: 'width 0.3s, background 0.3s',
        }} />
      </div>
    </div>
  )
}

// ── Fetch meta tags via CORS proxy ────────────────────────────────────────────
async function fetchMeta(url) {
  const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`
  const res = await fetch(proxyUrl)
  if (!res.ok) throw new Error(`Proxy error ${res.status}`)
  const { contents } = await res.json()
  if (!contents) throw new Error('Empty response')

  const parser = new DOMParser()
  const doc    = parser.parseFromString(contents, 'text/html')

  const title = doc.querySelector('title')?.textContent?.trim() ?? ''

  const descEl =
    doc.querySelector('meta[name="description"]') ||
    doc.querySelector('meta[property="og:description"]') ||
    doc.querySelector('meta[name="Description"]')
  const desc = descEl?.getAttribute('content')?.trim() ?? ''

  return { title, desc }
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function DetailPanel({ data, onClose }) {
  const isOpen = !!data

  const [metaTitle,    setMetaTitle]    = useState(null)
  const [metaDesc,     setMetaDesc]     = useState(null)
  const [metaLoading,  setMetaLoading]  = useState(false)
  const [metaError,    setMetaError]    = useState(null)

  useEffect(() => {
    if (!data?.url) return
    setMetaTitle(null)
    setMetaDesc(null)
    setMetaError(null)
    setMetaLoading(true)

    fetchMeta(data.url)
      .then(({ title, desc }) => {
        setMetaTitle(title)
        setMetaDesc(desc)
      })
      .catch(err => setMetaError(err.message))
      .finally(() => setMetaLoading(false))
  }, [data?.url])

  const TYPE_COLORS = {
    blog:     '#ff6b6b',
    landing:  '#4ade80',
    product:  '#0066FF',
    solution: '#a855f7',
    resource: '#FFB800',
    other:    '#6B7280',
  }

  const freshnessColor = {
    Fresh:   '#4ade80',
    Aging:   '#FFB800',
    Stale:   '#ff6b6b',
    Unknown: '#6B7280',
  }

  return (
    <div className={`detail-panel${isOpen ? ' open' : ''}`}>
      <div className="detail-header">
        <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 600, fontSize: 14, color: '#333344', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 340 }}>
          {data?.url || 'URL Details'}
        </div>
        <button className="detail-close" onClick={onClose}>×</button>
      </div>

      {data && (
        <>
          <div className="detail-content">
            <div className="detail-row">
              <div className="detail-label">Full URL</div>
              <div className="detail-value">
                <a href={data.url} target="_blank" rel="noopener noreferrer" className="detail-url-link">
                  {data.url}
                </a>
              </div>
            </div>

            <div className="detail-row">
              <div className="detail-label">Page Type</div>
              <div className="detail-value">
                <span className={`badge badge-${data.type}`} style={{ color: TYPE_COLORS[data.type], textTransform: 'capitalize' }}>
                  {data.type}
                </span>
              </div>
            </div>

            <div className="detail-row">
              <div className="detail-label">Section / Category</div>
              <div className="detail-value">{data.section || '—'}</div>
            </div>

            <div className="detail-row">
              <div className="detail-label">Last Modified</div>
              <div className="detail-value">
                {data.lastModified
                  ? `${data.lastModified} (${data.daysAgo != null ? data.daysAgo + ' days ago' : 'unknown'})`
                  : 'Not specified in sitemap'}
              </div>
            </div>

            <div className="detail-row">
              <div className="detail-label">Freshness</div>
              <div className="detail-value">
                <span style={{ color: freshnessColor[data.freshness] || '#6B7280', fontWeight: 500 }}>
                  {data.freshness}
                </span>
                {data.freshness === 'Stale' && (
                  <span style={{ fontSize: 12, color: '#6B7280', marginLeft: 8 }}>
                    — consider updating this page
                  </span>
                )}
              </div>
            </div>

            {data.priority && (
              <div className="detail-row">
                <div className="detail-label">Priority</div>
                <div className="detail-value">{data.priority}</div>
              </div>
            )}

            {data.changefreq && (
              <div className="detail-row">
                <div className="detail-label">Change Frequency</div>
                <div className="detail-value" style={{ textTransform: 'capitalize' }}>{data.changefreq}</div>
              </div>
            )}

            <div className="detail-row">
              <div className="detail-label">Sitemap Source</div>
              <div className="detail-value">
                <span className="source-tag">{data.source}</span>
              </div>
            </div>

            {/* ── SEO Meta Section ── */}
            <div style={{ borderTop: '1px solid #E2E8F0', marginTop: 8, paddingTop: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  SEO Meta
                </div>
                {metaLoading && (
                  <span style={{ fontSize: 11, color: '#9CA3AF' }}>Fetching…</span>
                )}
                {metaError && !metaLoading && (
                  <span style={{ fontSize: 11, color: '#ff6b6b' }} title={metaError}>Failed to fetch</span>
                )}
              </div>

              <MetaDisplay
                label="Meta Title"
                value={metaLoading ? '' : (metaTitle ?? '')}
                ideal={[50, 60]}
                max={70}
              />
              <MetaDisplay
                label="Meta Description"
                value={metaLoading ? '' : (metaDesc ?? '')}
                ideal={[120, 160]}
                max={180}
              />
            </div>
          </div>

          <div className="detail-footer">
            <a href={data.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', flex: 1 }}>
              <button className="btn-primary" style={{ width: '100%' }}>Open Page ↗</button>
            </a>
            <button className="btn-secondary" onClick={onClose}>Close</button>
          </div>
        </>
      )}
    </div>
  )
}
