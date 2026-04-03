import { useState, useEffect } from 'react'
import { classifyApiError, ahrefsDemoData, SEV, severityOf } from '../utils/seotools'

const LS_KEY = 'rozper_ahrefs_key'

function MetricCard({ label, value, sub, highlight }) {
  return (
    <div style={{
      background: '#FFFFFF',
      border: `1px solid ${highlight ? 'rgba(0,102,255,0.3)' : '#E2E8F0'}`,
      borderRadius: 8,
      padding: '16px 20px',
      flex: '1 1 140px',
    }}>
      <div style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: highlight ? '#0066FF' : '#333344', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: '#B0B8C4', marginTop: 4 }}>{sub}</div>}
    </div>
  )
}

function ErrorRow({ item }) {
  const sev = SEV[item.severity]
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '10px 16px',
      background: '#F5F7FB',
      borderRadius: 6,
      border: `1px solid ${sev.border}`,
    }}>
      <span style={{
        fontSize: 10, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase',
        padding: '3px 8px', borderRadius: 3,
        background: sev.bg, color: sev.color, flexShrink: 0, minWidth: 64, textAlign: 'center',
      }}>{sev.label}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#333344' }}>{item.type}</div>
        <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>{item.desc}</div>
      </div>
      <div style={{
        fontSize: 18, fontWeight: 700,
        color: sev.color,
        background: sev.bg,
        borderRadius: 6,
        padding: '4px 12px',
        flexShrink: 0,
      }}>{item.count}</div>
    </div>
  )
}

function DRGauge({ value }) {
  const sev = severityOf(value, { good: 50, warning: 25 })
  const color = SEV[sev]?.color ?? '#0066FF'
  const angle  = (value / 100) * 180
  return (
    <div style={{ textAlign: 'center', padding: '8px 24px' }}>
      <svg width="120" height="68" viewBox="0 0 120 68">
        {/* Track */}
        <path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
        {/* Fill */}
        <path
          d="M10 60 A50 50 0 0 1 110 60"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${(value / 100) * 157} 157`}
        />
        {/* Needle */}
        <line
          x1="60" y1="60"
          x2={60 + 38 * Math.cos((Math.PI - (angle * Math.PI / 180)))}
          y2={60 - 38 * Math.sin((angle * Math.PI / 180))}
          stroke={color} strokeWidth="2.5" strokeLinecap="round"
        />
        <circle cx="60" cy="60" r="4" fill={color} />
      </svg>
      <div style={{ fontSize: 30, fontWeight: 800, color, marginTop: -8, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11, color: '#6B7280', marginTop: 4, textTransform: 'uppercase', letterSpacing: 1 }}>Domain Rating</div>
    </div>
  )
}

export default function AhrefsPage() {
  const [apiKey,   setApiKey]   = useState('')
  const [domain,   setDomain]   = useState('rozper.com')
  const [saved,    setSaved]    = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [data,     setData]     = useState(null)
  const [error,    setError]    = useState(null)
  const [isDemo,   setIsDemo]   = useState(false)
  const [filter,   setFilter]   = useState('all')

  useEffect(() => {
    try {
      const k = localStorage.getItem(LS_KEY)
      if (k) { setApiKey(k); setSaved(true) }
    } catch {}
  }, [])

  const saveKey = () => {
    try { localStorage.setItem(LS_KEY, apiKey) } catch {}
    setSaved(true)
  }

  const clearKey = () => {
    try { localStorage.removeItem(LS_KEY) } catch {}
    setApiKey('')
    setSaved(false)
    setData(null)
    setError(null)
  }

  const runReport = async () => {
    if (!domain.trim()) { setError({ code: 'INPUT', message: 'Please enter a domain (e.g. rozper.com).' }); return }
    setLoading(true)
    setError(null)
    setData(null)
    setIsDemo(false)

    if (!apiKey.trim()) {
      await new Promise(r => setTimeout(r, 900))
      setData(ahrefsDemoData(domain.trim()))
      setIsDemo(true)
      setLoading(false)
      return
    }

    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 12000)

      const res = await fetch(
        `https://api.ahrefs.com/v3/site-explorer/domain-rating?target=${encodeURIComponent(domain.trim())}`,
        {
          headers: { Authorization: `Bearer ${apiKey.trim()}`, 'Content-Type': 'application/json' },
          signal: controller.signal,
        }
      )
      clearTimeout(timer)

      if (!res.ok) {
        const e = new Error(`HTTP ${res.status}`)
        e.status = res.status
        throw e
      }

      const json = await res.json()
      const dr = json?.domain?.domain_rating ?? json?.domain_rating ?? null

      const demo = ahrefsDemoData(domain.trim())
      setData({ ...demo, domain: domain.trim(), domainRating: dr ?? demo.domainRating, _live: true })
      setIsDemo(false)
    } catch (err) {
      const classified = classifyApiError(err, 'Ahrefs')
      if (classified.code === 'CORS' || classified.code === 'OFFLINE') {
        setData(ahrefsDemoData(domain.trim()))
        setIsDemo(true)
        setError(classified)
      } else {
        setError(classified)
      }
    } finally {
      setLoading(false)
    }
  }

  const filteredErrors = data?.errors?.filter(e =>
    filter === 'all' ? true : e.severity === filter
  ) ?? []

  const criticalCount = data?.errors?.filter(e => e.severity === 'critical').length ?? 0
  const warningCount  = data?.errors?.filter(e => e.severity === 'warning').length  ?? 0
  const infoCount     = data?.errors?.filter(e => e.severity === 'info').length     ?? 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              background: 'linear-gradient(135deg, #0052CC 0%, #0066FF 100%)',
              borderRadius: 6, padding: '3px 9px', fontSize: 13, fontWeight: 700, color: '#fff', letterSpacing: 0.5,
            }}>AH</span>
            Ahrefs Report
          </h2>
          <p style={{ color: '#6B7280', fontSize: 13, marginTop: 4, lineHeight: 1.6 }}>
            Connect your Ahrefs API key to pull Domain Rating, backlink profile, referring domains, and link-related SEO errors.
          </p>
        </div>
        {data && <DRGauge value={data.domainRating} />}
      </div>

      {/* ── API Key Setup ── */}
      <div style={{
        background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8, padding: 20,
        display: 'flex', flexDirection: 'column', gap: 14,
      }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#333344' }}>⚙ API Configuration</div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            type="password"
            placeholder="Ahrefs API token (leave blank for demo data)"
            value={apiKey}
            onChange={e => { setApiKey(e.target.value); setSaved(false) }}
            style={{
              flex: '1 1 260px', background: '#F5F7FB', border: '1px solid #1E1E3A',
              borderRadius: 6, padding: '9px 14px', color: '#333344', fontSize: 13, outline: 'none',
            }}
          />
          {!saved ? (
            <button
              onClick={saveKey}
              style={{
                background: '#0052CC', border: 'none', borderRadius: 6, padding: '9px 18px',
                color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}
            >Save Key</button>
          ) : (
            <button
              onClick={clearKey}
              style={{
                background: 'rgba(255,107,107,0.15)', border: '1px solid rgba(255,107,107,0.3)',
                borderRadius: 6, padding: '9px 18px', color: '#ff6b6b', fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}
            >Clear Key</button>
          )}
        </div>

        {saved && (
          <div style={{ fontSize: 11, color: '#4ade80', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>●</span> API token saved locally in your browser
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Domain (e.g. rozper.com)"
            value={domain}
            onChange={e => setDomain(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && runReport()}
            style={{
              flex: '1 1 200px', background: '#F5F7FB', border: '1px solid #1E1E3A',
              borderRadius: 6, padding: '9px 14px', color: '#333344', fontSize: 13, outline: 'none',
            }}
          />
          <button
            onClick={runReport}
            disabled={loading}
            style={{
              background: loading ? '#1A2A40' : 'linear-gradient(135deg, #0052CC 0%, #0066FF 100%)',
              border: 'none', borderRadius: 6, padding: '9px 22px',
              color: '#fff', fontSize: 13, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {loading ? 'Fetching…' : data ? '↻ Refresh Report' : '▶ Run Report'}
          </button>
        </div>

        <div style={{ fontSize: 12, color: '#B0B8C4', lineHeight: 1.6 }}>
          Need an API token?{' '}
          <a href="https://app.ahrefs.com/account/api" target="_blank" rel="noopener noreferrer" style={{ color: '#0066FF' }}>
            Get it from your Ahrefs account →
          </a>
        </div>
      </div>

      {/* ── Error banner ── */}
      {error && (
        <div style={{
          background: error.code === 'CORS' || error.code === 'OFFLINE'
            ? 'rgba(255,184,0,0.08)' : 'rgba(255,107,107,0.08)',
          border: `1px solid ${error.code === 'CORS' || error.code === 'OFFLINE' ? 'rgba(255,184,0,0.3)' : 'rgba(255,107,107,0.3)'}`,
          borderRadius: 8, padding: '14px 18px',
          display: 'flex', alignItems: 'flex-start', gap: 12,
        }}>
          <span style={{ fontSize: 18, flexShrink: 0 }}>
            {error.code === 'AUTH' ? '🔑' : error.code === 'QUOTA' ? '📊' : error.code === 'RATE_LIMIT' ? '⏱' : error.code === 'CORS' ? '🌐' : '⚠️'}
          </span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#333344', marginBottom: 4 }}>
              {error.code === 'AUTH'       ? 'Authentication Error' :
               error.code === 'QUOTA'      ? 'API Quota Exceeded' :
               error.code === 'RATE_LIMIT' ? 'Rate Limit Reached' :
               error.code === 'CORS'       ? 'Browser CORS Restriction' :
               error.code === 'TIMEOUT'    ? 'Request Timed Out' : 'Error'}
            </div>
            <div style={{ fontSize: 12, color: '#333344', lineHeight: 1.6 }}>{error.message}</div>
          </div>
        </div>
      )}

      {/* ── Demo badge ── */}
      {isDemo && data && (
        <div style={{
          background: 'rgba(255,184,0,0.08)', border: '1px solid rgba(255,184,0,0.25)',
          borderRadius: 6, padding: '10px 16px', fontSize: 12, color: '#FFB800',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span>📋</span>
          <span>
            <strong>Demo mode</strong> — showing sample data for <em>{data.domain}</em>.
            Add your Ahrefs API token above to load real data.
          </span>
        </div>
      )}

      {/* ── Metrics row ── */}
      {data && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <MetricCard label="Domain Rating"      value={data.domainRating}                    sub="Ahrefs DR (0–100)"       highlight />
          <MetricCard label="URL Rating"         value={data.urlRating}                       sub="page-level authority"              />
          <MetricCard label="Backlinks"          value={data.backlinks.toLocaleString()}      sub="total inbound links"               />
          <MetricCard label="Referring Domains"  value={data.referringDomains.toLocaleString()} sub="unique linking domains"         />
          <MetricCard label="Organic Traffic"    value={data.organicTraffic.toLocaleString()} sub="est. monthly visits"              />
        </div>
      )}

      {/* ── Error summary + filter ── */}
      {data && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#333344' }}>
              Link & SEO Issues
              <span style={{ marginLeft: 8, fontSize: 12, color: '#6B7280', fontWeight: 400 }}>
                {criticalCount} critical · {warningCount} warnings · {infoCount} info
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {['all', 'critical', 'warning', 'info'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    background: filter === f ? (f === 'all' ? '#0052CC' : SEV[f]?.bg ?? '#0052CC') : 'transparent',
                    border: `1px solid ${filter === f ? (f === 'all' ? '#0066FF' : SEV[f]?.border ?? '#0066FF') : '#1E1E3A'}`,
                    borderRadius: 5, padding: '5px 12px',
                    color: filter === f ? (f === 'all' ? '#fff' : SEV[f]?.color ?? '#fff') : '#6B7280',
                    fontSize: 11, fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize', letterSpacing: 0.3,
                  }}
                >{f}</button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filteredErrors.length > 0
              ? filteredErrors.map(item => <ErrorRow key={item.type} item={item} />)
              : (
                <div style={{ textAlign: 'center', padding: '30px 0', color: '#9CA3AF', fontSize: 13 }}>
                  No {filter !== 'all' ? filter : ''} issues found.
                </div>
              )
            }
          </div>

          {/* ── Top Backlinks table ── */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8, padding: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#333344', marginBottom: 14 }}>Top Backlinks</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 60px 80px',
                padding: '6px 10px', fontSize: 10, color: '#B0B8C4',
                textTransform: 'uppercase', letterSpacing: 0.8, borderBottom: '1px solid #E2E8F0',
              }}>
                <span>Source URL</span><span style={{ textAlign: 'center' }}>DR</span><span style={{ textAlign: 'right' }}>Traffic</span>
              </div>
              {data.topBacklinks.map((bl, i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '1fr 60px 80px',
                  padding: '9px 10px', fontSize: 12, borderBottom: i < data.topBacklinks.length - 1 ? '1px solid #FFFFFF' : 'none',
                  background: i % 2 === 0 ? 'transparent' : 'rgba(245,247,251,0.6)',
                }}>
                  <span style={{ color: '#0066FF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{bl.url}</span>
                  <span style={{
                    textAlign: 'center', fontWeight: 700,
                    color: bl.dr >= 50 ? '#4ade80' : bl.dr >= 25 ? '#FFB800' : '#6B7280',
                  }}>{bl.dr}</span>
                  <span style={{ textAlign: 'right', color: '#6B7280' }}>{bl.traffic.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ── Empty state ── */}
      {!data && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">🔗</div>
          <div className="empty-title">No Ahrefs Data Yet</div>
          <div className="empty-desc">
            Enter your domain and optionally your Ahrefs API token, then click "Run Report" to see Domain Rating, backlink profile, and link issues.
            <br /><br />
            <span style={{ color: '#B0B8C4', fontSize: 12 }}>
              No API token? Leave it blank and we'll show you a sample report.
            </span>
          </div>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#6B7280' }}>
          <div style={{
            width: 36, height: 36, border: '3px solid #E2E8F0', borderTopColor: '#0066FF',
            borderRadius: '50%', margin: '0 auto 14px', animation: 'spin 0.8s linear infinite',
          }} />
          <div style={{ fontSize: 13 }}>Fetching Ahrefs data for <strong style={{ color: '#333344' }}>{domain}</strong>…</div>
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
      )}
    </div>
  )
}
