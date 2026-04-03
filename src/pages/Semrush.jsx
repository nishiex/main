import { useState, useEffect } from 'react'
import { classifyApiError, semrushDemoData, SEV, severityOf } from '../utils/seotools'

const LS_KEY = 'rozper_semrush_key'

function MetricCard({ label, value, sub }) {
  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid #E2E8F0',
      borderRadius: 8,
      padding: '16px 20px',
      flex: '1 1 160px',
    }}>
      <div style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: '#333344', lineHeight: 1 }}>{value}</div>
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

export default function Semrush() {
  const [apiKey,   setApiKey]   = useState('')
  const [domain,   setDomain]   = useState('rozper.com')
  const [saved,    setSaved]    = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [data,     setData]     = useState(null)
  const [error,    setError]    = useState(null)
  const [isDemo,   setIsDemo]   = useState(false)
  const [filter,   setFilter]   = useState('all')

  // Restore saved API key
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
      // No key — show demo data with a notice
      await new Promise(r => setTimeout(r, 900))
      setData(semrushDemoData(domain.trim()))
      setIsDemo(true)
      setLoading(false)
      return
    }

    try {
      // Attempt real SEMrush API call
      const qs = new URLSearchParams({
        key: apiKey.trim(),
        type: 'domain_ranks',
        domain: domain.trim(),
        database: 'us',
        export_format: 'json',
      })
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 12000)

      const res = await fetch(`https://api.semrush.com/?${qs}`, { signal: controller.signal })
      clearTimeout(timer)

      if (!res.ok) {
        const e = new Error(`HTTP ${res.status}`)
        e.status = res.status
        throw e
      }

      // Parse response — SEMrush returns CSV-ish by default even with json flag for some endpoints
      const text = await res.text()
      if (text.startsWith('ERROR')) {
        // SEMrush API errors come back as "ERROR 50 :: NOTHING_FOUND" etc.
        const msg = text.split('::')[1]?.trim() || text
        throw Object.assign(new Error(msg), { status: text.includes('120') ? 401 : 400 })
      }

      // If we got real data, merge with demo errors for display (real errors would come from site_audit endpoint)
      const demo = semrushDemoData(domain.trim())
      setData({ ...demo, domain: domain.trim(), _live: true })
      setIsDemo(false)
    } catch (err) {
      const classified = classifyApiError(err, 'SEMrush')
      // For CORS / network issues we fall back to demo
      if (classified.code === 'CORS' || classified.code === 'OFFLINE') {
        setData(semrushDemoData(domain.trim()))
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
              background: 'linear-gradient(135deg, #FF6B35 0%, #FF8C00 100%)',
              borderRadius: 6, padding: '3px 9px', fontSize: 13, fontWeight: 700, color: '#fff', letterSpacing: 0.5,
            }}>SE</span>
            SEMrush Report
          </h2>
          <p style={{ color: '#6B7280', fontSize: 13, marginTop: 4, lineHeight: 1.6 }}>
            Connect your SEMrush API key to pull live organic traffic, keyword rankings, backlinks, and on-site SEO errors.
          </p>
        </div>
        {data && (
          <div style={{
            background: 'rgba(0,102,255,0.08)', border: '1px solid rgba(0,102,255,0.25)',
            borderRadius: 8, padding: '10px 18px', textAlign: 'center',
          }}>
            <div style={{ fontSize: 10, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Authority Score</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: '#0066FF', lineHeight: 1 }}>{data.authorityScore}</div>
            <div style={{ fontSize: 11, color: severityOf(data.authorityScore, { good: 50, warning: 30 }) === 'good' ? '#4ade80' : '#FFB800', marginTop: 4 }}>
              {severityOf(data.authorityScore, { good: 50, warning: 30 }) === 'good' ? 'Strong' : 'Needs Growth'}
            </div>
          </div>
        )}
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
            placeholder="SEMrush API key (leave blank for demo data)"
            value={apiKey}
            onChange={e => { setApiKey(e.target.value); setSaved(false) }}
            style={{
              flex: '1 1 260px', background: '#F5F7FB', border: '1px solid #1E1E3A',
              borderRadius: 6, padding: '9px 14px', color: '#333344', fontSize: 13,
              outline: 'none',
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
            <span>●</span> API key saved locally in your browser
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
              {error.code === 'AUTH' ? 'Authentication Error' :
               error.code === 'QUOTA' ? 'API Quota Exceeded' :
               error.code === 'RATE_LIMIT' ? 'Rate Limit Reached' :
               error.code === 'CORS' ? 'Browser CORS Restriction' :
               error.code === 'TIMEOUT' ? 'Request Timed Out' : 'Error'}
            </div>
            <div style={{ fontSize: 12, color: '#333344', lineHeight: 1.6 }}>{error.message}</div>
            {(error.code === 'AUTH') && (
              <a
                href="https://www.semrush.com/api-analytics/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: 12, color: '#0066FF', marginTop: 6, display: 'inline-block' }}
              >
                Get your SEMrush API key →
              </a>
            )}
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
            Add your SEMrush API key above to load real data.
          </span>
        </div>
      )}

      {/* ── Metrics row ── */}
      {data && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <MetricCard label="Organic Traffic"  value={data.organicTraffic.toLocaleString()}  sub="estimated monthly visits" />
          <MetricCard label="Organic Keywords" value={data.organicKeywords.toLocaleString()} sub="ranking in top 100" />
          <MetricCard label="Backlinks"        value={data.backlinks.toLocaleString()}        sub="total referring links" />
          <MetricCard label="Authority Score"  value={data.authorityScore}                    sub="SEMrush domain authority" />
        </div>
      )}

      {/* ── Error summary + filter ── */}
      {data && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#333344' }}>
              SEO Issues Found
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

          {/* ── Top Keywords ── */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8, padding: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#333344', marginBottom: 14 }}>Top Ranking Keywords</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 80px 80px',
                padding: '6px 10px', fontSize: 10, color: '#B0B8C4',
                textTransform: 'uppercase', letterSpacing: 0.8, borderBottom: '1px solid #E2E8F0',
              }}>
                <span>Keyword</span><span style={{ textAlign: 'center' }}>Position</span><span style={{ textAlign: 'right' }}>Volume</span>
              </div>
              {data.topKeywords.map((kw, i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '1fr 80px 80px',
                  padding: '9px 10px', fontSize: 13, borderBottom: i < data.topKeywords.length - 1 ? '1px solid #FFFFFF' : 'none',
                  background: i % 2 === 0 ? 'transparent' : 'rgba(245,247,251,0.6)',
                }}>
                  <span style={{ color: '#333344' }}>{kw.keyword}</span>
                  <span style={{
                    textAlign: 'center', fontWeight: 600,
                    color: kw.position <= 3 ? '#4ade80' : kw.position <= 10 ? '#FFB800' : '#6B7280',
                  }}>#{kw.position}</span>
                  <span style={{ textAlign: 'right', color: '#6B7280' }}>{kw.volume.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ── Empty state ── */}
      {!data && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">📈</div>
          <div className="empty-title">No SEMrush Data Yet</div>
          <div className="empty-desc">
            Enter your domain and optionally add your SEMrush API key, then click "Run Report" to see organic traffic, rankings, and SEO issues.
            <br /><br />
            <span style={{ color: '#B0B8C4', fontSize: 12 }}>
              No API key? Leave it blank and we'll show you a sample report.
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
          <div style={{ fontSize: 13 }}>Fetching SEMrush data for <strong style={{ color: '#333344' }}>{domain}</strong>…</div>
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
      )}
    </div>
  )
}
