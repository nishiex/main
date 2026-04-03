import { useState, useMemo } from 'react'
import { exportCSV } from '../utils/helpers'

const BASE_URL = 'https://www.rozper.com'

export default function BrokenLinks({ allPages, onRowClick }) {
  const [checking, setChecking] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results,  setResults]  = useState(null)
  const [filter,   setFilter]   = useState('all')

  const runCheck = async () => {
    if (!allPages.length) return
    setChecking(true)
    setProgress(0)
    setResults(null)

    const sample  = allPages.slice(0, 300)
    const checked = []
    let done      = 0

    for (const page of sample) {
      // Build full URL — handle both relative and absolute formats
      let fullUrl = page.url
      if (!fullUrl.startsWith('http')) {
        fullUrl = BASE_URL + (fullUrl.startsWith('/') ? fullUrl : '/' + fullUrl)
      }

      let status = 'unknown'
      try {
        const res = await fetch(fullUrl, { method: 'HEAD', mode: 'no-cors' })
        // no-cors returns opaque — treat as reachable
        status = (res.ok || res.type === 'opaque') ? 'ok' : 'broken'
      } catch {
        status = 'error'
      }

      checked.push({ ...page, linkStatus: status, fullUrl })
      done++
      setProgress(Math.round((done / sample.length) * 100))
      await new Promise(r => setTimeout(r, 80))
    }

    setResults(checked)
    setChecking(false)
  }

  const filtered = useMemo(() => {
    if (!results) return []
    if (filter === 'all') return results
    return results.filter(r => r.linkStatus === filter)
  }, [results, filter])

  const okCount      = results?.filter(r => r.linkStatus === 'ok').length      ?? 0
  const errorCount   = results?.filter(r => r.linkStatus === 'error').length   ?? 0
  const unknownCount = results?.filter(r => r.linkStatus === 'unknown').length ?? 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h2>Broken Links</h2>
        <p style={{ color: '#6B7280', fontSize: 13, marginTop: 4, lineHeight: 1.6 }}>
          HEAD-checks up to 300 pages from your loaded URLs. Pages that fail to respond are flagged as errors.
          For a full crawl, connect via WordPress or load your complete sitemap.
        </p>
      </div>

      <button
        className="run-audit-btn"
        onClick={runCheck}
        disabled={checking || !allPages.length}
      >
        {checking ? `Checking… ${progress}%` : results ? '↻ Re-check Links' : '▶ Check Links'}
      </button>

      {!allPages.length && (
        <div className="empty-state">
          <div className="empty-icon">🔗</div>
          <div className="empty-title">No URLs Loaded</div>
          <div className="empty-desc">Load your sitemap or connect WordPress first to enable broken-link checking.</div>
        </div>
      )}

      {checking && (
        <div className="progress-container">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: progress + '%' }} />
          </div>
          <div className="progress-text">{progress}%</div>
        </div>
      )}

      {results && !checking && (
        <>
          {/* Summary pills */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {[
              { label: 'Reachable', key: 'ok',      count: okCount,       color: '#4ade80' },
              { label: 'Error',     key: 'error',    count: errorCount,    color: '#ff6b6b' },
              { label: 'Unknown',   key: 'unknown',  count: unknownCount,  color: '#0066FF' },
              { label: 'All',       key: 'all',      count: results.length, color: '#6B7280' },
            ].map(s => (
              <div
                key={s.key}
                onClick={() => setFilter(s.key)}
                style={{
                  cursor: 'pointer',
                  padding: '8px 16px',
                  borderRadius: 8,
                  background: filter === s.key ? `rgba(0,102,255,0.1)` : '#FFFFFF',
                  border: `1px solid ${filter === s.key ? s.color : '#E2E8F0'}`,
                  display: 'flex', alignItems: 'center', gap: 8,
                  transition: 'all 0.2s',
                }}
              >
                <span style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.count}</span>
                <span style={{ fontSize: 12, color: '#6B7280' }}>{s.label}</span>
              </div>
            ))}

            <button
              className="toolbar-btn"
              style={{ marginLeft: 'auto' }}
              onClick={() => exportCSV(filtered.map(r => ({
                url:      r.url,
                title:    r.title || '',
                status:   r.linkStatus,
                fullUrl:  r.fullUrl,
                type:     r.type || '',
                section:  r.section || '',
              })), `broken-links-${new Date().toISOString().split('T')[0]}.csv`)}
            >
              Export CSV
            </button>
          </div>

          {/* Results table */}
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>URL</th>
                  <th>Section</th>
                  <th>Status</th>
                  <th>Type</th>
                  <th>Last Modified</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#9CA3AF', padding: 32 }}>
                      No results for selected filter.
                    </td>
                  </tr>
                ) : filtered.map(r => (
                  <tr key={r.url} onClick={() => onRowClick(r)} style={{ cursor: 'pointer' }}>
                    <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <a
                        href={r.fullUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={e => e.stopPropagation()}
                        style={{ color: '#0066FF', textDecoration: 'none' }}
                      >
                        {r.url}
                      </a>
                    </td>
                    <td style={{ color: '#6B7280', fontSize: 12 }}>{r.section || '—'}</td>
                    <td>
                      <span style={{
                        fontSize: 11, fontWeight: 600,
                        padding: '2px 8px', borderRadius: 4,
                        background: r.linkStatus === 'ok'    ? 'rgba(74,222,128,0.12)'
                                  : r.linkStatus === 'error' ? 'rgba(255,107,107,0.12)'
                                  : 'rgba(106,180,232,0.12)',
                        color:     r.linkStatus === 'ok'    ? '#4ade80'
                                 : r.linkStatus === 'error' ? '#ff6b6b'
                                 : '#0066FF',
                      }}>
                        {r.linkStatus === 'ok' ? '✓ Reachable' : r.linkStatus === 'error' ? '✗ Error' : '? Unknown'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${r.type || 'other'}`}>
                        {r.type || 'other'}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: '#9CA3AF', whiteSpace: 'nowrap' }}>
                      {r.lastModified || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary bar */}
          <div style={{
            background: '#FFFFFF', border: '1px solid #E2E8F0',
            borderRadius: 8, padding: '12px 16px',
            display: 'flex', gap: 24, flexWrap: 'wrap',
          }}>
            <div style={{ fontSize: 12, color: '#6B7280' }}>
              Checked <strong style={{ color: '#333344' }}>{results.length}</strong> pages
            </div>
            <div style={{ fontSize: 12, color: '#6B7280' }}>
              <strong style={{ color: '#4ade80' }}>{okCount}</strong> reachable
              {' · '}
              <strong style={{ color: '#ff6b6b' }}>{errorCount}</strong> errors
              {' · '}
              <strong style={{ color: '#0066FF' }}>{unknownCount}</strong> unknown
            </div>
            <div style={{ fontSize: 12, color: '#9CA3AF', marginLeft: 'auto' }}>
              Using HEAD requests — CORS may affect results
            </div>
          </div>
        </>
      )}
    </div>
  )
}
