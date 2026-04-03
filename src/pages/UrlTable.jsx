import { useState, useMemo } from 'react'
import Pagination from '../components/Pagination'
import { exportCSV } from '../utils/helpers'

const ROWS_PER_PAGE = 50

const TYPE_LABELS = {
  blog: 'Blog',
  landing: 'Landing',
  product: 'Product',
  solution: 'Solution',
  resource: 'Resource',
  other: 'Other',
}

const SECTION_TITLES = {
  'all-urls': 'All URLs',
  'blog-posts': 'Blog Posts',
  'landing-pages': 'Landing Pages',
}

export default function UrlTable({ allPages, typeFilter, section, onRowClick }) {
  const [page, setPage] = useState(1)
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sortField, setSortField] = useState('url')
  const [sortDir, setSortDir] = useState('asc')

  const base = useMemo(
    () => (typeFilter ? allPages.filter(p => p.type === typeFilter) : allPages),
    [allPages, typeFilter]
  )

  const sections = useMemo(
    () => [...new Set(base.map(p => p.section))].sort(),
    [base]
  )

  const filtered = useMemo(() => {
    let rows = base
    if (activeFilter !== 'all') rows = rows.filter(p => p.section === activeFilter)
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(p =>
        p.url.toLowerCase().includes(q) ||
        p.section.toLowerCase().includes(q) ||
        p.source.toLowerCase().includes(q)
      )
    }
    // Sort
    rows = [...rows].sort((a, b) => {
      let va = a[sortField] ?? ''
      let vb = b[sortField] ?? ''
      if (sortField === 'daysAgo') {
        va = a.daysAgo ?? 9999
        vb = b.daysAgo ?? 9999
      }
      if (typeof va === 'string') va = va.toLowerCase()
      if (typeof vb === 'string') vb = vb.toLowerCase()
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return rows
  }, [base, activeFilter, search, sortField, sortDir])

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE)
  const pageData = filtered.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE)

  const handleSearch = val => { setSearch(val); setPage(1) }
  const handleFilter = val => { setActiveFilter(val); setPage(1) }
  const handleReset = () => { setSearch(''); setActiveFilter('all'); setPage(1) }

  const handleSort = field => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDir('asc')
    }
    setPage(1)
  }

  const sortIcon = field => sortField === field ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <h2>{SECTION_TITLES[section] || 'Pages'}</h2>

      <div className="toolbar">
        <button
          className="toolbar-btn"
          onClick={() => exportCSV(filtered, `rozper-${section}-${new Date().toISOString().split('T')[0]}.csv`)}
        >
          Export CSV
        </button>
        <button className="toolbar-btn" onClick={handleReset}>Reset</button>
        <span style={{ fontSize: 12, color: '#9CA3AF', marginLeft: 'auto' }}>
          {filtered.length.toLocaleString()} URLs
        </span>
      </div>

      <input
        type="text"
        className="search-box"
        placeholder="Search by URL, section, or sitemap..."
        value={search}
        onChange={e => handleSearch(e.target.value)}
      />

      <div className="pill-group">
        <div
          className={`pill${activeFilter === 'all' ? ' active' : ''}`}
          onClick={() => handleFilter('all')}
        >
          All
        </div>
        {sections.map(s => (
          <div
            key={s}
            className={`pill${activeFilter === s ? ' active' : ''}`}
            onClick={() => handleFilter(s)}
          >
            {s}
          </div>
        ))}
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th style={{ cursor: 'pointer' }} onClick={() => handleSort('url')}>
                URL{sortIcon('url')}
              </th>
              {!typeFilter && (
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('type')}>
                  Type{sortIcon('type')}
                </th>
              )}
              <th style={{ cursor: 'pointer' }} onClick={() => handleSort('section')}>
                Section{sortIcon('section')}
              </th>
              <th style={{ cursor: 'pointer' }} onClick={() => handleSort('lastModified')}>
                Last Modified{sortIcon('lastModified')}
              </th>
              <th style={{ cursor: 'pointer' }} onClick={() => handleSort('freshness')}>
                Freshness{sortIcon('freshness')}
              </th>
              <th>Sitemap</th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td
                  colSpan={typeFilter ? 5 : 6}
                  style={{ textAlign: 'center', color: '#B0B8C4', padding: '32px' }}
                >
                  No URLs found
                </td>
              </tr>
            ) : (
              pageData.map(p => (
                <tr key={p.id ?? p.url} onClick={() => onRowClick(p)}>
                  <td style={{ maxWidth: 340, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.url}
                  </td>
                  {!typeFilter && (
                    <td>
                      <span className={`badge badge-${p.type}`}>
                        {TYPE_LABELS[p.type] ?? p.type}
                      </span>
                    </td>
                  )}
                  <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.section}
                  </td>
                  <td style={{ whiteSpace: 'nowrap', color: p.lastModified ? '#E2E8F0' : '#6B7280' }}>
                    {p.lastModified || '—'}
                  </td>
                  <td>
                    <span className={`freshness-${p.freshness.toLowerCase()}`}>{p.freshness}</span>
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
