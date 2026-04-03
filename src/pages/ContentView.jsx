import { useState, useMemo } from 'react'
import Pagination from '../components/Pagination'
import { exportCSV } from '../utils/helpers'

const ROWS_PER_PAGE = 50

// ── helpers ──────────────────────────────────────────────────────────────────
function freshnessColor(f) {
  if (f === 'Fresh')   return '#4ade80'
  if (f === 'Aging')   return '#FFB800'
  if (f === 'Stale')   return '#ff6b6b'
  return '#9CA3AF'
}

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid #E2E8F0',
      borderRadius: 8,
      padding: '14px 20px',
      flex: '1 1 130px',
    }}>
      <div style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: color ?? '#333344', lineHeight: 1 }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 11, color: '#B0B8C4', marginTop: 4 }}>{sub}</div>}
    </div>
  )
}

// ── main component ────────────────────────────────────────────────────────────
// mode: 'blogs'  → type === 'blog'
// mode: 'pages'  → type !== 'blog'
export default function ContentView({ allPages, mode, onRowClick }) {
  const [search,    setSearch]    = useState('')
  const [secFilter, setSecFilter] = useState('all')
  const [sortField, setSortField] = useState('lastModified')
  const [sortDir,   setSortDir]   = useState('desc')
  const [page,      setPage]      = useState(1)

  const isBlogsMode = mode === 'blogs'
  const title       = isBlogsMode ? 'Blogs' : 'Pages'
  const icon        = isBlogsMode ? '✍️' : '📄'
  const emptyDesc   = isBlogsMode
    ? 'No blog posts found. Load a sitemap or connect WordPress to see your blog content.'
    : 'No pages found. Load a sitemap or connect WordPress to see your landing and product pages.'

  // ── base filter ────────────────────────────────────────────────────────────
  const base = useMemo(() => {
    return isBlogsMode
      ? allPages.filter(p => p.type === 'blog')
      : allPages.filter(p => p.type !== 'blog')
  }, [allPages, isBlogsMode])

  // ── stats ──────────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const fresh = base.filter(p => p.freshness === 'Fresh').length
    const aging = base.filter(p => p.freshness === 'Aging').length
    const stale = base.filter(p => p.freshness === 'Stale').length
    const sorted = [...base].filter(p => p.lastModified).sort((a, b) => b.lastModified.localeCompare(a.lastModified))
    const lastPub = sorted[0]?.lastModified ?? '—'
    return { total: base.length, fresh, aging, stale, lastPub }
  }, [base])

  // ── section pills ──────────────────────────────────────────────────────────
  const sections = useMemo(() => [...new Set(base.map(p => p.section))].sort(), [base])

  // ── filtered + sorted rows ─────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let rows = base
    if (secFilter !== 'all') rows = rows.filter(p => p.section === secFilter)
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(p =>
        p.url.toLowerCase().includes(q) ||
        (p.section ?? '').toLowerCase().includes(q) ||
        (p.wpTitle ?? '').toLowerCase().includes(q)
      )
    }
    rows = [...rows].sort((a, b) => {
      let va = sortField === 'daysAgo' ? (a.daysAgo ?? 9999) : (a[sortField] ?? '')
      let vb = sortField === 'daysAgo' ? (b.daysAgo ?? 9999) : (b[sortField] ?? '')
      if (typeof va === 'string') va = va.toLowerCase()
      if (typeof vb === 'string') vb = vb.toLowerCase()
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return rows
  }, [base, secFilter, search, sortField, sortDir])

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE)
  const pageData   = filtered.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE)

  const handleSearch = v => { setSearch(v); setPage(1) }
  const handleSec    = v => { setSecFilter(v); setPage(1) }
  const handleReset  = () => { setSearch(''); setSecFilter('all'); setPage(1) }
  const handleSort   = f => {
    if (sortField === f) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(f); setSortDir('asc') }
    setPage(1)
  }
  const sortIcon = f => sortField === f ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''

  // ── empty state ────────────────────────────────────────────────────────────
  if (base.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <h2>{icon} {title}</h2>
          <p style={{ color: '#6B7280', fontSize: 13, marginTop: 4 }}>
            {isBlogsMode ? 'All blog post URLs from your sitemap or WordPress.' : 'All non-blog pages from your sitemap or WordPress.'}
          </p>
        </div>
        <div className="empty-state">
          <div className="empty-icon">{icon}</div>
          <div className="empty-title">No {title} Yet</div>
          <div className="empty-desc">{emptyDesc}</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2>{icon} {title}</h2>
          <p style={{ color: '#6B7280', fontSize: 13, marginTop: 4, lineHeight: 1.6 }}>
            {isBlogsMode
              ? `${stats.total.toLocaleString()} blog post${stats.total !== 1 ? 's' : ''} across your site — sorted by last modified date.`
              : `${stats.total.toLocaleString()} page${stats.total !== 1 ? 's' : ''} (landing, product, solution, and more) — excluding blog posts.`
            }
          </p>
        </div>
        <button
          className="toolbar-btn"
          onClick={() => exportCSV(filtered, `rozper-${mode}-${new Date().toISOString().split('T')[0]}.csv`)}
          style={{ alignSelf: 'flex-start', marginTop: 4 }}
        >
          ↓ Export CSV
        </button>
      </div>

      {/* ── Stats row ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <StatCard label="Total"        value={stats.total.toLocaleString()} sub={`${title.toLowerCase()} loaded`} />
        <StatCard label="Fresh"        value={stats.fresh}  sub="updated < 30 days"  color="#4ade80" />
        <StatCard label="Aging"        value={stats.aging}  sub="30–90 days old"     color="#FFB800" />
        <StatCard label="Stale"        value={stats.stale}  sub="older than 90 days" color="#ff6b6b" />
        <StatCard label="Last Updated" value={stats.lastPub} sub="most recent entry" color="#0066FF" />
      </div>

      {/* ── Search ── */}
      <input
        type="text"
        className="search-box"
        placeholder={`Search ${title.toLowerCase()} by URL, section, or title…`}
        value={search}
        onChange={e => handleSearch(e.target.value)}
      />

      {/* ── Section pills + reset ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div
          className={`pill${secFilter === 'all' ? ' active' : ''}`}
          onClick={() => handleSec('all')}
        >All sections</div>
        {sections.map(s => (
          <div
            key={s}
            className={`pill${secFilter === s ? ' active' : ''}`}
            onClick={() => handleSec(s)}
          >{s}</div>
        ))}
        {(search || secFilter !== 'all') && (
          <button
            onClick={handleReset}
            style={{
              marginLeft: 'auto', background: 'transparent',
              border: '1px solid #1E1E3A', borderRadius: 4,
              color: '#6B7280', fontSize: 11, padding: '4px 10px', cursor: 'pointer',
            }}
          >✕ Reset</button>
        )}
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#9CA3AF' }}>
          {filtered.length.toLocaleString()} result{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* ── Table ── */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th style={{ cursor: 'pointer', minWidth: 260 }} onClick={() => handleSort('url')}>
                URL{sortIcon('url')}
              </th>
              {!isBlogsMode && (
                <th style={{ cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => handleSort('type')}>
                  Type{sortIcon('type')}
                </th>
              )}
              <th style={{ cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => handleSort('section')}>
                Section{sortIcon('section')}
              </th>
              <th style={{ cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => handleSort('lastModified')}>
                Last Modified{sortIcon('lastModified')}
              </th>
              <th style={{ cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => handleSort('freshness')}>
                Freshness{sortIcon('freshness')}
              </th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td
                  colSpan={isBlogsMode ? 5 : 6}
                  style={{ textAlign: 'center', color: '#B0B8C4', padding: '32px' }}
                >
                  No results match your search.
                </td>
              </tr>
            ) : (
              pageData.map(p => (
                <tr
                  key={p.id ?? p.url}
                  onClick={() => onRowClick(p)}
                  style={{ cursor: 'pointer' }}
                >
                  <td style={{ maxWidth: 340, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.wpTitle ? (
                        <>
                          <span style={{ color: '#333344', fontWeight: 500 }}>{p.wpTitle}</span>
                          <span style={{ display: 'block', fontSize: 11, color: '#9CA3AF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {p.url}
                          </span>
                        </>
                      ) : (
                        <span>{p.url}</span>
                      )}
                    </div>
                  </td>
                  {!isBlogsMode && (
                    <td>
                      <span className={`badge badge-${p.type}`} style={{ textTransform: 'capitalize' }}>
                        {p.type ?? 'other'}
                      </span>
                    </td>
                  )}
                  <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#333344' }}>
                    {p.section || '—'}
                  </td>
                  <td style={{ whiteSpace: 'nowrap', color: p.lastModified ? '#E2E8F0' : '#6B7280' }}>
                    {p.lastModified || '—'}
                  </td>
                  <td>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 3,
                      color: freshnessColor(p.freshness),
                      background: `${freshnessColor(p.freshness)}18`,
                    }}>
                      {p.freshness}
                    </span>
                  </td>
                  <td>
                    <span className="source-tag">{p.source}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  )
}
