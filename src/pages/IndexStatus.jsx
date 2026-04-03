import { useState, useMemo } from 'react'
import { exportCSV } from '../utils/helpers'
import Pagination from '../components/Pagination'

const ROWS_PER_PAGE = 25

function inferIndexability(page) {
  const url = (page.url || '').toLowerCase()

  if (url.includes('?') || url.includes('#'))            return { status: 'noindex', reason: 'Query string / fragment in URL' }
  if (url.includes('/tag/') || url.includes('/tags/'))   return { status: 'noindex', reason: 'Tag archive' }
  if (url.includes('/author/'))                          return { status: 'noindex', reason: 'Author archive' }
  if (url.includes('/page/'))                            return { status: 'noindex', reason: 'Paginated archive' }
  if (url.includes('/feed') || url.includes('/rss'))     return { status: 'noindex', reason: 'Feed URL' }
  if (url.includes('/wp-') || url.includes('/admin'))    return { status: 'noindex', reason: 'WP system URL' }
  if (url.includes('/category/'))                        return { status: 'noindex', reason: 'Category archive' }

  // Freshness + SEO score signals (if available from WP)
  const seo = page.seoScore ?? null
  if (page.freshness === 'Stale' && seo !== null && seo < 55) return { status: 'warning', reason: 'Stale content, low SEO score' }
  if (seo !== null && seo < 45)                               return { status: 'warning', reason: 'Very low SEO score' }
  if (page.freshness === 'Stale')                             return { status: 'warning', reason: 'Content not updated in 90+ days' }
  if (page.changefreq === 'never')                            return { status: 'warning', reason: 'Change freq set to never' }

  return { status: 'indexed', reason: 'Likely indexed' }
}

const STATUS_CONFIG = {
  indexed: { label: 'Likely Indexed',   color: '#4ade80', bg: 'rgba(74,222,128,0.12)'  },
  warning: { label: 'May Have Issues',  color: '#FFB800', bg: 'rgba(255,184,0,0.12)'   },
  noindex: { label: 'Likely NoIndex',   color: '#ff6b6b', bg: 'rgba(255,107,107,0.12)' },
}

export default function IndexStatus({ allPages, onRowClick }) {
  const [page,   setPage]   = useState(1)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const enriched = useMemo(
    () => allPages.map(p => ({ ...p, ...inferIndexability(p) })),
    [allPages]
  )

  const indexed = enriched.filter(p => p.status === 'indexed').length
  const warning = enriched.filter(p => p.status === 'warning').length
  const noindex = enriched.filter(p => p.status === 'noindex').length

  const filtered = useMemo(() => {
    let rows = enriched
    if (filter !== 'all') rows = rows.filter(p => p.status === filter)
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(p =>
        (p.url || '').toLowerCase().includes(q) ||
        (p.title || p.section || '').toLowerCase().includes(q)
      )
    }
    return rows
  }, [enriched, filter, search])

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE)
  const pageData   = filtered.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE)

  const handleFilterChange = key => { setFilter(key); setPage(1) }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h2>Index Status</h2>
        <p style={{ color: '#6B7280', fontSize: 13, marginTop: 4, lineHeight: 1.6 }}>
          Estimated indexability based on URL patterns and content signals.
          For definitive status, connect Google Search Console.
        </p>
      </div>

      {/* Summary pills */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {[
          { key: 'indexed', label: 'Likely Indexed',   count: indexed,          color: '#4ade80' },
          { key: 'warning', label: 'May Have Issues',  count: warning,          color: '#FFB800' },
          { key: 'noindex', label: 'Likely NoIndex',   count: noindex,          color: '#ff6b6b' },
          { key: 'all',     label: 'All Pages',        count: enriched.length,  color: '#0066FF' },
        ].map(s => (
          <div
            key={s.key}
            onClick={() => handleFilterChange(s.key)}
            style={{
              cursor: 'pointer', padding: '8px 16px', borderRadius: 8,
              background: filter === s.key ? 'rgba(0,102,255,0.1)' : '#FFFFFF',
              border: `1px solid ${filter === s.key ? s.color : '#E2E8F0'}`,
              display: 'flex', alignItems: 'center', gap: 8,
              transition: 'all 0.2s',
            }}
          >
            <span style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.count}</span>
            <span style={{ fontSize: 12, color: '#6B7280' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <button
          className="toolbar-btn"
          onClick={() => exportCSV(filtered.map(p => ({
            url:           p.url,
            section:       p.section || '',
            type:          p.type || '',
            index_status:  p.status,
            reason:        p.reason,
            freshness:     p.freshness || '',
            last_modified: p.lastModified || '',
            priority:      p.priority || '',
            changefreq:    p.changefreq || '',
          })), `index-status-${new Date().toISOString().split('T')[0]}.csv`)}
        >
          Export CSV
        </button>
        <button className="toolbar-btn" onClick={() => { setSearch(''); setFilter('all'); setPage(1) }}>
          Reset
        </button>
        <span style={{ fontSize: 12, color: '#9CA3AF', marginLeft: 'auto' }}>
          {filtered.length} pages
        </span>
      </div>

      {/* Search */}
      <input
        type="text"
        className="search-box"
        placeholder="Search by URL or section…"
        value={search}
        onChange={e => { setSearch(e.target.value); setPage(1) }}
      />

      {/* Table */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>URL</th>
              <th>Section</th>
              <th>Index Status</th>
              <th>Reason</th>
              <th>Freshness</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: '#9CA3AF', padding: 32 }}>
                  {allPages.length === 0
                    ? 'No data — load your sitemap or connect WordPress first.'
                    : 'No results match your filter or search.'}
                </td>
              </tr>
            ) : pageData.map(p => {
              const cfg = STATUS_CONFIG[p.status]
              return (
                <tr key={p.id ?? p.url} onClick={() => onRowClick(p)} style={{ cursor: 'pointer' }}>
                  <td style={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.url}
                  </td>
                  <td style={{ fontSize: 12, color: '#6B7280' }}>{p.section || '—'}</td>
                  <td>
                    <span style={{
                      fontSize: 11, fontWeight: 600,
                      padding: '2px 8px', borderRadius: 4,
                      background: cfg.bg,
                      color: cfg.color,
                    }}>
                      {cfg.label}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: '#9CA3AF', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.reason}
                  </td>
                  <td>
                    <span className={`freshness-${(p.freshness || 'unknown').toLowerCase()}`}>
                      {p.freshness || '—'}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: '#6B7280' }}>{p.priority || '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Legend */}
      <div style={{
        display: 'flex', gap: 20, flexWrap: 'wrap',
        padding: '12px 16px',
        background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
        fontSize: 12, color: '#9CA3AF',
      }}>
        <span>Legend:</span>
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <span key={key} style={{ color: cfg.color }}>
            ● {cfg.label}
          </span>
        ))}
        <span style={{ marginLeft: 'auto' }}>
          ⚠ Estimates only — verify with Google Search Console
        </span>
      </div>
    </div>
  )
}
