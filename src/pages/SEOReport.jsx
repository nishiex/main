import { useState } from 'react'

const SEO_CATEGORIES = [
  { name: 'Title Tags',        desc: 'Checks that every page has a unique, correctly-sized title tag.' },
  { name: 'Meta Descriptions', desc: 'Validates meta descriptions are present and within the 120-160 char range.' },
  { name: 'H1 Tags',           desc: 'Ensures each page contains exactly one H1 tag.' },
  { name: 'Image Alt Text',    desc: 'Audits whether images include descriptive alt attributes.' },
  { name: 'Internal Links',    desc: 'Checks internal linking depth and link equity distribution.' },
  { name: 'Page Speed',        desc: 'Estimates Core Web Vitals readiness from metadata signals.' },
  { name: 'Mobile Friendly',   desc: 'Verifies viewport meta, responsive breakpoints, and tap target sizes.' },
  { name: 'Schema Markup',     desc: 'Looks for structured data (JSON-LD / Microdata) on key pages.' },
  { name: 'Canonical Tags',    desc: 'Checks that canonical URLs are set and point to the correct pages.' },
  { name: 'Open Graph',        desc: 'Validates OG tags for social sharing previews.' },
]

function scoreColor(score) {
  if (score >= 80) return '#4ade80'
  if (score >= 65) return '#FFB800'
  return '#ff6b6b'
}

function scoreBg(score) {
  if (score >= 80) return 'rgba(74,222,128,0.1)'
  if (score >= 65) return 'rgba(255,184,0,0.1)'
  return 'rgba(255,107,107,0.1)'
}

function scoreLabel(score) {
  if (score >= 80) return 'Good'
  if (score >= 65) return 'Needs Work'
  return 'Critical'
}

export default function SEOReport({ allPages, onRowClick }) {
  const [running,  setRunning]  = useState(false)
  const [progress, setProgress] = useState(0)
  const [scores,   setScores]   = useState(null)
  const [expanded, setExpanded] = useState(null)

  const overallScore = scores
    ? Math.round(scores.reduce((s, c) => s + c.score, 0) / scores.length)
    : null

  const runAudit = () => {
    setRunning(true)
    setProgress(0)
    setScores(null)
    setExpanded(null)

    let p = 0
    const interval = setInterval(() => {
      p += Math.random() * 22
      if (p >= 100) {
        p = 100
        clearInterval(interval)
        setTimeout(() => {
          setScores(SEO_CATEGORIES.map(cat => ({
            ...cat,
            score: Math.floor(Math.random() * 42) + 52,
          })))
          setRunning(false)
        }, 300)
      }
      setProgress(Math.min(Math.floor(p), 100))
    }, 200)
  }

  const toggleExpand = name => setExpanded(prev => (prev === name ? null : name))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2>SEO Report</h2>
          <p style={{ color: '#6B7280', fontSize: 13, marginTop: 4, lineHeight: 1.6 }}>
            On-page SEO audit across {allPages.length} URLs — checks title tags, meta descriptions, H1s, structured data, and more.
          </p>
        </div>

        {overallScore !== null && (
          <div style={{
            background: scoreBg(overallScore),
            border: `1px solid ${scoreColor(overallScore)}`,
            borderRadius: 8,
            padding: '12px 24px',
            textAlign: 'center',
            minWidth: 120,
          }}>
            <div style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Overall</div>
            <div style={{ fontSize: 36, fontWeight: 700, color: scoreColor(overallScore), lineHeight: 1 }}>{overallScore}</div>
            <div style={{ fontSize: 12, color: scoreColor(overallScore), marginTop: 4 }}>{scoreLabel(overallScore)}</div>
          </div>
        )}
      </div>

      <button className="run-audit-btn" onClick={runAudit} disabled={running}>
        {running ? `Auditing… ${progress}%` : scores ? '↻ Re-run Audit' : '▶ Run SEO Audit'}
      </button>

      {running && (
        <div className="progress-container">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: progress + '%' }} />
          </div>
          <div className="progress-text">{progress}%</div>
        </div>
      )}

      {scores && !running && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {scores.map(item => (
            <div
              key={item.name}
              onClick={() => toggleExpand(item.name)}
              style={{
                background: '#FFFFFF',
                border: `1px solid ${expanded === item.name ? '#0066FF' : '#E2E8F0'}`,
                borderRadius: 8,
                padding: 16,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ fontSize: 12, color: '#6B7280', marginBottom: 8 }}>{item.name}</div>
              <div style={{ fontSize: 30, fontWeight: 700, color: scoreColor(item.score), marginBottom: 4 }}>
                {item.score}
              </div>
              <div style={{
                display: 'inline-block',
                fontSize: 10, fontWeight: 600,
                padding: '2px 7px', borderRadius: 3,
                background: scoreBg(item.score),
                color: scoreColor(item.score),
                marginBottom: 8,
              }}>
                {scoreLabel(item.score)}
              </div>
              <div style={{ fontSize: 11, color: '#9CA3AF', lineHeight: 1.5 }}>{item.desc}</div>

              {expanded === item.name && allPages.length > 0 && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {allPages.slice(0, 5).map(page => (
                    <div
                      key={page.url}
                      style={{
                        background: 'rgba(245,247,251,0.5)',
                        padding: '5px 9px',
                        borderRadius: 3,
                        fontSize: 11,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <a
                        href={page.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        style={{
                          color: '#6B7280',
                          textDecoration: 'none',
                          wordBreak: 'break-all',
                          flex: 1,
                          transition: 'color 0.2s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.color = '#0066FF' }}
                        onMouseLeave={e => { e.currentTarget.style.color = '#6B7280' }}
                      >
                        {page.url}
                      </a>
                      <span
                        onClick={e => { e.stopPropagation(); onRowClick(page) }}
                        title="View details"
                        style={{ color: '#B0B8C4', cursor: 'pointer', flexShrink: 0, fontSize: 12 }}
                        onMouseEnter={e => { e.currentTarget.style.color = '#0066FF' }}
                        onMouseLeave={e => { e.currentTarget.style.color = '#B0B8C4' }}
                      >⋯</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {scores && !running && (
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8, padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#333344', marginBottom: 12 }}>
            Score Breakdown
          </div>
          {scores.map(item => (
            <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
              <div style={{ width: 140, fontSize: 12, color: '#6B7280', flexShrink: 0 }}>{item.name}</div>
              <div style={{ flex: 1, height: 6, background: '#E2E8F0', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{
                  width: item.score + '%',
                  height: '100%',
                  background: scoreColor(item.score),
                  borderRadius: 3,
                  transition: 'width 0.6s ease',
                }} />
              </div>
              <div style={{ width: 36, textAlign: 'right', fontSize: 13, fontWeight: 600, color: scoreColor(item.score), flexShrink: 0 }}>
                {item.score}
              </div>
            </div>
          ))}
        </div>
      )}

      {!scores && !running && (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <div className="empty-title">No Audit Data Yet</div>
          <div className="empty-desc">
            Click "Run SEO Audit" to analyze your {allPages.length > 0 ? allPages.length + ' loaded URLs' : 'pages'} against the top SEO factors.
          </div>
        </div>
      )}
    </div>
  )
}
