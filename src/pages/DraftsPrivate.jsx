import { useState, useMemo, useEffect, useCallback } from 'react'
import Pagination from '../components/Pagination'
import { exportCSV } from '../utils/helpers'
import { useCredentials } from '../context/CredentialsContext'
import { fetchDraftsAndPrivate } from '../utils/wordpress'

const ROWS_PER_PAGE = 50

function freshnessColor(f) {
  if (f === 'Fresh') return '#4ade80'
  if (f === 'Aging') return '#FFB800'
  if (f === 'Stale') return '#ff6b6b'
  return '#9CA3AF'
}

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{
      background:   '#FFFFFF',
      border:       '1px solid #E2E8F0',
      borderRadius:  8,
      padding:      '14px 20px',
      flex:         '1 1 130px',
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

export default function DraftsPrivate({ draftPages: propPages = [], authError: propAuthError = null, onRowClick }) {
  const [items,      setItems]      = useState(propPages)
  const [authError,  setAuthError]  = useState(propAuthError)
  const [loading,    setLoading]    = useState(false)
  const [retryMsg,   setRetryMsg]   = useState('')
  const [search,     setSearch]     = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [sortField,  setSortField]  = useState('lastModified')
  const [sortDir,    setSortDir]    = useState('desc')
  const [page,       setPage]       = useState(1)

  // Sync with parent props
  useEffect(() => { setItems(propPages)         }, [propPages])
  useEffect(() => { setAuthError(propAuthError) }, [propAuthError])

  // Credentials from context (available app-wide via CredentialsProvider)
  const { wpUsername: username, wpPassword: appPassword } = useCredentials()
  const hasAuth = !!(username && appPassword)

  // Core fetch function
  const doFetch = useCallback(async () => {
    if (!hasAuth) return
    setLoading(true)
    setRetryMsg('')
    setAuthError(null)
    try {
      const result = await fetchDraftsAndPrivate({ username, appPassword })
      const loaded = result.results || []
      setItems(loaded)
      setAuthError(result.authError || null)
      if (!result.authError) setRetryMsg('Loaded ' + loaded.length + ' items')
      setPage(1)
    } catch (err) {
      setAuthError(err.message)
    } finally {
      setLoading(false)
    }
  }, [username, appPassword, hasAuth])

  // Auto-fetch on mount if parent didn't supply data
  useEffect(() => {
    if (propPages.length === 0 && !propAuthError && hasAuth) {
      doFetch()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleRetry = doFetch

  // Stats
  const stats = useMemo(() => {
    const draft   = items.filter(p => p.status === 'draft').length
    const priv    = items.filter(p => p.status === 'private').length
    const pending = items.filter(p => p.status === 'pending').length
    const sorted  = [...items].filter(p => p.lastModified).sort((a, b) => b.lastModified.localeCompare(a.lastModified))
    const lastMod = sorted[0]?.lastModified ?? '—'
    return { total: items.length, draft, priv, pending, lastMod }
  }, [items])

  const types = useMemo(() => [...new Set(items.map(p => p.type).filter(Boolean))].sort(), [items])

  // Filter + sort
  const filtered = useMemo(() => {
    let rows = items
    if (statusFilter !== 'all') rows = rows.filter(p => p.status === statusFilter)
    if (typeFilter   !== 'all') rows = rows.filter(p => p.type   === typeFilter)
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(p =>
        (p.url    || '').toLowerCase().includes(q) ||
        (p.title  || '').toLowerCase().includes(q) ||
        (p.status || '').toLowerCase().includes(q)
      )
    }
    rows = [...rows].sort((a, b) => {
      let va = sortField === 'daysAgo' ? (a.daysAgo ?? 9999) : (a[sortField] ?? '')
      let vb = sortField === 'daysAgo' ? (b.daysAgo ?? 9999) : (b[sortField] ?? '')
      if (typeof va === 'string') va = va.toLowerCase()
      if (typeof vb === 'string') vb = vb.toLowerCase()
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ?  1 : -1
      return 0
    })
    return rows
  }, [items, statusFilter, typeFilter, search, sortField, sortDir])

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE) || 1
  const pageData   = filtered.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE)

  const handleSearch = v => { setSearch(v);       setPage(1) }
  const handleStatus = v => { setStatusFilter(v); setPage(1) }
  const handleType   = v => { setTypeFilter(v);   setPage(1) }
  const handleReset  = () => { setSearch(''); setStatusFilter('all'); setTypeFilter('all'); setPage(1) }
  const handleSort   = f => {
    if (sortField === f) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(f); setSortDir('asc') }
    setPage(1)
  }
  const sortIcon = f => sortField === f ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''

  // Auth error state
  if (authError) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2>🔒 Drafts &amp; Private</h2>
            <p style={{ color: '#6B7280', fontSize: 13, marginTop: 4 }}>
              Fetching as <strong>{username}</strong> from credentials.js
            </p>
          </div>
          <button className="toolbar-btn" onClick={handleRetry} disabled={loading || !hasAuth}>
            {loading ? 'Loading…' : '↺ Retry Fetch'}
          </button>
        </div>
        <div style={{
          background: '#2D1B1B', border: '1px solid #7F2828', borderRadius: 8,
          padding: '16px 20px', color: '#F87171',
        }}>
          <strong style={{ display: 'block', marginBottom: 6 }}>Authentication Failed</strong>
          <code style={{ fontSize: 12, wordBreak: 'break-all' }}>{authError}</code>
          <div style={{ marginTop: 12, fontSize: 13, color: '#CBD5E1', lineHeight: 1.8 }}>
            To fix this:
            <ol style={{ margin: '6px 0 0 18px', padding: 0 }}>
              <li>Log in to <a href="https://www.rozper.com/wp-admin" target="_blank" rel="noopener noreferrer" style={{ color: '#60A5FA' }}>rozper.com/wp-admin</a></li>
              <li>Go to <strong>Users → Profile</strong> → scroll to <strong>Application Passwords</strong></li>
              <li>Generate a new password and copy it</li>
              <li>Paste it into <code style={{ background: '#1A1A2E', padding: '1px 4px', borderRadius: 3 }}>src/config/credentials.js</code> → <code>appPassword</code></li>
              <li>Save the file, then click <strong>Retry Fetch</strong> above</li>
            </ol>
          </div>
        </div>
      </div>
    )
  }

  // Empty state
  if (items.length === 0 && !loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2>🔒 Drafts &amp; Private</h2>
            <p style={{ color: '#6B7280', fontSize: 13, marginTop: 4 }}>
              Fetching as <strong>{username}</strong> from credentials.js
            </p>
          </div>
          <button className="toolbar-btn" onClick={handleRetry} disabled={loading || !hasAuth}>
            {loading ? 'Loading…' : '↺ Retry Fetch'}
          </button>
        </div>
        <div className="empty-state">
          <div className="empty-icon">🔒</div>
          <div className="empty-title">No Drafts or Private Pages</div>
          <div className="empty-desc">
            {hasAuth
              ? 'No draft or private content found, or the Application Password may be invalid. Click Retry Fetch to try again.'
              : 'Add your WordPress username and Application Password to credentials.js to load drafts.'}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2>🔒 Drafts &amp; Private</h2>
          <p style={{ color: '#6B7280', fontSize: 13, marginTop: 4, lineHeight: 1.6 }}>
            {stats.total.toLocaleString()} item{stats.total !== 1 ? 's' : ''} — draft, private &amp; pending posts/pages.
            Fetching as <strong>{username}</strong>.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            className="toolbar-btn"
            onClick={() => exportCSV(filtered, 'rozper-drafts-' + new Date().toISOString().split('T')[0] + '.csv')}
          >
            ↓ Export CSV
          </button>
          <button className="toolbar-btn" onClick={handleRetry} disabled={loading || !hasAuth}>
            {loading ? 'Loading…' : '↺ Retry Fetch'}
          </button>
        </div>
      </div>

      {/* Success message */}
      {retryMsg && (
        <div style={{ background: '#1A2A20', border: '1px solid #2D5A3A', borderRadius: 6, padding: '8px 14px', color: '#4CAF74', fontSize: 13 }}>
          {retryMsg}
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <StatCard label="Total"        value={stats.total.toLocaleString()} sub="items loaded"     />
        <StatCard label="Draft"        value={stats.draft}   sub="unpublished"       color="#7B8EC8" />
        <StatCard label="Private"      value={stats.priv}    sub="restricted"        color="#B07BDE" />
        <StatCard label="Pending"      value={stats.pending} sub="awaiting review"   color="#9EBF50" />
        <StatCard label="Last Modified" value={stats.lastMod} sub="most recent entry" color="#0066FF" />
      </div>

      {/* Search */}
      <input
        type="text"
        className="search-box"
        placeholder="Search by title, URL, or status…"
        value={search}
        onChange={e => handleSearch(e.target.value)}
      />

      {/* Type filter pills */}
      {types.length > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: '#B0B8C4', flexShrink: 0 }}>Type:</span>
          <div className={`pill${typeFilter === 'all' ? ' active' : ''}`} onClick={() => handleType('all')}>All</div>
          {types.map(t => (
            <div key={t} className={`pill${typeFilter === t ? ' active' : ''}`} onClick={() => handleType(t)}
              style={{ textTransform: 'capitalize' }}>{t}</div>
          ))}
        </div>
      )}

      {/* Status pills + reset */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        {['all', 'draft', 'private', 'pending'].map(s => (
          <div key={s} className={`pill${statusFilter === s ? ' active' : ''}`} onClick={() => handleStatus(s)}>
            {s === 'all' ? 'All statuses' : s.charAt(0).toUpperCase() + s.slice(1)}
          </div>
        ))}
        {(search || statusFilter !== 'all' || typeFilter !== 'all') && (
          <button onClick={handleReset} style={{
            marginLeft: 'auto', background: 'transparent',
            border: '1px solid #1E1E3A', borderRadius: 4,
            color: '#6B7280', fontSize: 11, padding: '4px 10px', cursor: 'pointer',
          }}>✕ Reset</button>
        )}
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#9CA3AF' }}>
          {filtered.length.toLocaleString()} result{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th style={{ cursor: 'pointer', minWidth: 260 }} onClick={() => handleSort('title')}>
                Title{sortIcon('title')}
              </th>
              <th style={{ cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => handleSort('status')}>
                Status{sortIcon('status')}
              </th>
              <th style={{ cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => handleSort('type')}>
                Type{sortIcon('type')}
              </th>
              <th style={{ cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => handleSort('lastModified')}>
                Last Modified{sortIcon('lastModified')}
              </th>
              <th style={{ cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => handleSort('freshness')}>
                Freshness{sortIcon('freshness')}
              </th>
              <th>URL</th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: '#B0B8C4', padding: '32px' }}>
                  No results match your search.
                </td>
              </tr>
            ) : (
              pageData.map(p => (
                <tr
                  key={p.id ?? p.url}
                  onClick={() => onRowClick && onRowClick(p)}
                  style={{ cursor: 'pointer' }}
                >
                  <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#333344', fontWeight: 500 }}>
                      {p.title || p.wpTitle || '(no title)'}
                    </div>
                    <div style={{ fontSize: 11, color: '#9CA3AF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.url}
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${p.status}`} style={{ textTransform: 'capitalize' }}>
                      {p.status ?? '—'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${p.type}`} style={{ textTransform: 'capitalize' }}>
                      {p.type ?? '—'}
                    </span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap', color: p.lastModified ? '#E2E8F0' : '#6B7280' }}>
                    {p.lastModified || '—'}
                  </td>
                  <td>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 3,
                      color: freshnessColor(p.freshness),
                      background: freshnessColor(p.freshness) + '18',
                    }}>
                      {p.freshness}
                    </span>
                  </td>
                  <td style={{ maxWidth: 200 }}>
                    {p.url ? (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        style={{ color: '#0066FF', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}
                      >
                        {p.url.replace(/^https?:\/\//, '')}
                      </a>
                    ) : '—'}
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
