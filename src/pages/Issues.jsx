import { useState, useMemo } from 'react'

export default function Issues({ allPages, onRowClick }) {
  const [expanded, setExpanded] = useState(null)

  const issues = useMemo(() => {
    if (!allPages.length) return []

    const stale = allPages.filter(p => p.freshness === 'Stale')
    const aging = allPages.filter(p => p.freshness === 'Aging')
    const noDate = allPages.filter(p => !p.lastModified)
    const highPriNoDate = allPages.filter(p => !p.lastModified && parseFloat(p.priority) >= 0.8)
    const lowPriority = allPages.filter(p => p.priority && parseFloat(p.priority) < 0.3)

    const result = []

    if (stale.length > 0) {
      result.push({
        id: 'stale',
        severity: 'critical',
        title: 'Stale Content',
        desc: `${stale.length} pages haven't been updated in over 90 days. These may rank poorly due to outdated content.`,
        count: stale.length,
        pages: stale.slice(0, 30),
      })
    }

    if (aging.length > 0) {
      result.push({
        id: 'aging',
        severity: 'warning',
        title: 'Aging Content',
        desc: `${aging.length} pages were last modified between 30 and 90 days ago. Consider refreshing.`,
        count: aging.length,
        pages: aging.slice(0, 20),
      })
    }

    if (noDate.length > 0) {
      result.push({
        id: 'no-date',
        severity: noDate.length > 50 ? 'warning' : 'info',
        title: 'Missing lastmod Date',
        desc: `${noDate.length} URLs have no lastmod date in the sitemap. Search engines use this to prioritize crawling.`,
        count: noDate.length,
        pages: noDate.slice(0, 20),
      })
    }

    if (highPriNoDate.length > 0) {
      result.push({
        id: 'high-pri-no-date',
        severity: 'warning',
        title: 'High Priority URLs Without Dates',
        desc: `${highPriNoDate.length} high-priority URLs (0.8+) are missing lastmod. These are important pages that should be tracked.`,
        count: highPriNoDate.length,
        pages: highPriNoDate.slice(0, 20),
      })
    }

    if (lowPriority.length > 0) {
      result.push({
        id: 'low-priority',
        severity: 'info',
        title: 'Low Priority URLs',
        desc: `${lowPriority.length} pages have a sitemap priority below 0.3. Verify these are intentionally deprioritized.`,
        count: lowPriority.length,
        pages: lowPriority.slice(0, 20),
      })
    }

    return result
  }, [allPages])

  if (allPages.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🔍</div>
        <div className="empty-title">No Data to Analyze</div>
        <div className="empty-desc">Load the Rozper sitemap first to see issues and recommendations.</div>
      </div>
    )
  }

  if (issues.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <h2>Issues</h2>
        <div className="empty-state">
          <div className="empty-icon">✅</div>
          <div className="empty-title">No Issues Found</div>
          <div className="empty-desc">All {allPages.length.toLocaleString()} URLs look good!</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <h2>Issues</h2>
      <p style={{ fontSize: 13, color: '#9CA3AF' }}>
        {issues.length} issue{issues.length !== 1 ? 's' : ''} found across {allPages.length.toLocaleString()} URLs.
      </p>

      <div className="issue-cards">
        {issues.map(issue => (
          <div
            key={issue.id}
            className="issue-card"
            onClick={() => setExpanded(expanded === issue.id ? null : issue.id)}
          >
            <div className="issue-header">
              <span className={`issue-severity ${issue.severity}`}>{issue.severity}</span>
              <span className="issue-title">{issue.title}</span>
            </div>
            <div className="issue-desc">{issue.desc}</div>
            <div className="issue-count">
              {issue.count} affected URL{issue.count !== 1 ? 's' : ''} — click to {expanded === issue.id ? 'collapse' : 'expand'}
            </div>

            {expanded === issue.id && (
              <div className="issue-expanded">
                {issue.pages.map(p => (
                  <div
                    key={p.url}
                    className="issue-url"
                    onClick={e => { e.stopPropagation(); onRowClick(p) }}
                  >
                    {p.url}
                    {p.lastModified && <span style={{ color: '#B0B8C4', marginLeft: 8 }}>{p.lastModified}</span>}
                  </div>
                ))}
                {issue.count > issue.pages.length && (
                  <div style={{ fontSize: 12, color: '#B0B8C4', padding: '6px 10px' }}>
                    …and {(issue.count - issue.pages.length).toLocaleString()} more
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
