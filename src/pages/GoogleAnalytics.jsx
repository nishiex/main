import { useState, useEffect, useCallback, useRef } from 'react'
import { useCredentials } from '../context/CredentialsContext'

const GA_STORAGE_KEY = 'rozper_ga_creds'
const SCOPES = 'https://www.googleapis.com/auth/analytics.readonly'

// ── Load Google Identity Services ─────────────────────────────────────────────
function loadGIS() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts) { resolve(); return }
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.onload = resolve
    s.onerror = () => reject(new Error('Failed to load Google Identity Services'))
    document.head.appendChild(s)
  })
}

// ── GA4 Data API helper ───────────────────────────────────────────────────────
async function runReport(accessToken, propertyId, body) {
  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  )
  const json = await res.json()
  if (!res.ok) throw new Error(json.error?.message || `GA API error ${res.status}`)
  return json
}

function dateStr(daysAgo) {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString().split('T')[0]
}

// ── Chart helpers ─────────────────────────────────────────────────────────────
function BarChart({ labels, values, color }) {
  const max = Math.max(...values, 1)
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 120, overflowX: 'auto' }}>
      {labels.map((label, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: '0 0 auto', minWidth: 18 }}>
          <div
            title={`${label}: ${Number(values[i]).toLocaleString()}`}
            style={{
              width: 14,
              height: `${Math.max(2, Math.round((values[i] / max) * 100))}px`,
              background: color,
              borderRadius: '2px 2px 0 0',
              opacity: 0.85,
              cursor: 'default',
              transition: 'opacity 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = 1}
            onMouseLeave={e => e.currentTarget.style.opacity = 0.85}
          />
        </div>
      ))}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function GoogleAnalytics() {
  const { gaClientId, gaPropertyId, hasGACredentials } = useCredentials()

  const [creds,       setCreds]       = useState(() => {
    // 1. Check context credentials first
    if (hasGACredentials()) {
      return { clientId: gaClientId, propertyId: gaPropertyId }
    }
    // 2. Fall back to localStorage
    try { return JSON.parse(localStorage.getItem(GA_STORAGE_KEY)) || null } catch { return null }
  })
  const [formClient,  setFormClient]  = useState(() => gaClientId  || '')
  const [formProp,    setFormProp]    = useState(() => gaPropertyId || '')
  const [accessToken, setAccessToken] = useState(null)
  const [gaData,      setGaData]      = useState(null)
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState(null)
  const [range,       setRange]       = useState(30)
  const [activeTab,   setActiveTab]   = useState('overview')
  const tokenClientRef = useRef(null)

  // ── Save / clear credentials ─────────────────────────────────────────────
  const saveCreds = () => {
    const c = { clientId: formClient.trim(), propertyId: formProp.trim().replace(/^properties\//, '') }
    localStorage.setItem(GA_STORAGE_KEY, JSON.stringify(c))
    setCreds(c)
    setError(null)
  }

  const clearCreds = () => {
    localStorage.removeItem(GA_STORAGE_KEY)
    setCreds(null)
    setAccessToken(null)
    setGaData(null)
    setError(null)
    tokenClientRef.current = null
  }

  // ── Fetch GA data once we have a token + property ────────────────────────
  const fetchData = useCallback(async (token, propertyId, days) => {
    setLoading(true)
    setError(null)
    try {
      const dateRange = { startDate: dateStr(days - 1), endDate: 'today' }

      const [dailyRes, pagesRes, channelsRes] = await Promise.all([
        // Daily sessions + pageviews + users
        runReport(token, propertyId, {
          dateRanges: [dateRange],
          dimensions: [{ name: 'date' }],
          metrics: [
            { name: 'sessions' },
            { name: 'screenPageViews' },
            { name: 'totalUsers' },
            { name: 'bounceRate' },
          ],
          orderBys: [{ dimension: { dimensionName: 'date' }, desc: false }],
          limit: 90,
        }),
        // Top pages
        runReport(token, propertyId, {
          dateRanges: [dateRange],
          dimensions: [{ name: 'pagePath' }, { name: 'pageTitle' }],
          metrics: [
            { name: 'sessions' },
            { name: 'averageSessionDuration' },
            { name: 'bounceRate' },
          ],
          orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
          limit: 10,
        }),
        // Channels
        runReport(token, propertyId, {
          dateRanges: [dateRange],
          dimensions: [{ name: 'sessionDefaultChannelGroup' }],
          metrics: [{ name: 'sessions' }],
          orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
          limit: 10,
        }),
      ])

      // ── Parse daily ──────────────────────────────────────────────────────
      const CHANNEL_COLORS = {
        'Organic Search': '#4ade80',
        'Direct':         '#0066FF',
        'Referral':       '#FFB800',
        'Organic Social': '#a855f7',
        'Paid Search':    '#ff6b6b',
        'Email':          '#0066FF',
        'Display':        '#fb923c',
      }
      const daily = (dailyRes.rows || []).map(r => ({
        date:       r.dimensionValues[0].value,
        sessions:   parseInt(r.metricValues[0].value),
        pageviews:  parseInt(r.metricValues[1].value),
        users:      parseInt(r.metricValues[2].value),
        bounceRate: parseFloat(r.metricValues[3].value),
      }))

      const labels    = daily.map(d => `${d.date.slice(4,6)}/${d.date.slice(6)}`)
      const sessions  = daily.map(d => d.sessions)
      const pageviews = daily.map(d => d.pageviews)
      const users     = daily.map(d => d.users)

      const totSessions  = sessions.reduce((a, b) => a + b, 0)
      const totPageviews = pageviews.reduce((a, b) => a + b, 0)
      const totUsers     = users.reduce((a, b) => a + b, 0)
      const avgBounce    = daily.length
        ? (daily.reduce((a, d) => a + d.bounceRate, 0) / daily.length * 100).toFixed(1)
        : '0.0'

      // ── Parse top pages ──────────────────────────────────────────────────
      const topPages = (pagesRes.rows || []).map(r => {
        const secs = parseFloat(r.metricValues[1].value)
        const m    = Math.floor(secs / 60)
        const s    = Math.round(secs % 60)
        return {
          path:     r.dimensionValues[0].value,
          title:    r.dimensionValues[1].value || r.dimensionValues[0].value,
          sessions: parseInt(r.metricValues[0].value),
          avgTime:  `${m}:${String(s).padStart(2, '0')}`,
          bounce:   (parseFloat(r.metricValues[2].value) * 100).toFixed(1) + '%',
        }
      })

      // ── Parse channels ───────────────────────────────────────────────────
      const channels = (channelsRes.rows || []).map(r => ({
        name:     r.dimensionValues[0].value,
        sessions: parseInt(r.metricValues[0].value),
        color:    CHANNEL_COLORS[r.dimensionValues[0].value] || '#6B7280',
      }))
      const totalChannelSessions = channels.reduce((a, c) => a + c.sessions, 0)

      setGaData({ labels, sessions, pageviews, users, totSessions, totPageviews, totUsers, avgBounce, topPages, channels, totalChannelSessions })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // ── Init token client when creds are set ────────────────────────────────
  const initAndConnect = useCallback(async () => {
    if (!creds) return
    setError(null)
    try {
      await loadGIS()
      tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
        client_id: creds.clientId,
        scope: SCOPES,
        callback: (resp) => {
          if (resp.error) { setError(resp.error_description || resp.error); return }
          setAccessToken(resp.access_token)
          fetchData(resp.access_token, creds.propertyId, range)
        },
      })
      tokenClientRef.current.requestAccessToken()
    } catch (err) {
      setError(err.message)
    }
  }, [creds, range, fetchData])

  // Re-fetch when range changes and we already have a token
  useEffect(() => {
    if (accessToken && creds) {
      fetchData(accessToken, creds.propertyId, range)
    }
  }, [range]) // eslint-disable-line react-hooks/exhaustive-deps

  const TABS = ['overview', 'top pages', 'channels']

  // ── CREDENTIALS FORM ─────────────────────────────────────────────────────
  if (!creds) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <h2>Google Analytics</h2>
          <p style={{ color: '#6B7280', fontFamily: 'Inter, sans-serif', fontSize: 13, marginTop: 4, lineHeight: 1.6 }}>
            Connect your GA4 property to view real traffic insights.
          </p>
        </div>

        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8, padding: 24, maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: 14, fontFamily: 'Archivo, sans-serif', fontWeight: 600, color: '#333344' }}>Connect GA4 Property</div>

          {/* How-to */}
          <div style={{ background: 'rgba(0,102,255,0.04)', border: '1px solid rgba(0,102,255,0.12)', borderRadius: 6, padding: '12px 14px', fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#0066FF', lineHeight: 1.8 }}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Setup steps:</div>
            <ol style={{ paddingLeft: 18, margin: 0 }}>
              <li>Go to <strong>Google Cloud Console</strong> → APIs & Services → Credentials</li>
              <li>Create an <strong>OAuth 2.0 Client ID</strong> (Web application type)</li>
              <li>Add <strong>{window.location.origin}</strong> to Authorized JavaScript origins</li>
              <li>Enable the <strong>Google Analytics Data API</strong> in your project</li>
              <li>Find your <strong>GA4 Property ID</strong> in Analytics → Admin → Property Settings</li>
            </ol>
          </div>

          <div className="form-group">
            <label className="form-label">OAuth 2.0 Client ID</label>
            <input
              className="form-input"
              placeholder="xxxxxxxxxxxx-xxxxxxxxxxxxxxxxxxxxxxxx.apps.googleusercontent.com"
              value={formClient}
              onChange={e => setFormClient(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">GA4 Property ID</label>
            <input
              className="form-input"
              placeholder="123456789"
              value={formProp}
              onChange={e => setFormProp(e.target.value)}
            />
            <div className="form-hint">Numeric ID only — found in Analytics → Admin → Property Settings.</div>
          </div>

          {error && (
            <div className="connect-result error">{error}</div>
          )}

          <button
            className="btn-connect"
            disabled={!formClient.trim() || !formProp.trim()}
            onClick={saveCreds}
          >
            Save & Connect
          </button>
        </div>
      </div>
    )
  }

  // ── CONNECTED — show connect button or data ───────────────────────────────
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2>Google Analytics</h2>
          <p style={{ color: '#6B7280', fontFamily: 'Inter, sans-serif', fontSize: 13, marginTop: 4, lineHeight: 1.6 }}>
            Property ID: <strong style={{ color: '#0066FF' }}>{creds.propertyId}</strong>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Date range */}
          {[7, 14, 30].map(d => (
            <button
              key={d}
              onClick={() => setRange(d)}
              style={{
                background:   range === d ? 'rgba(0,102,255,0.08)' : '#FFFFFF',
                border:       `1px solid ${range === d ? '#0066FF' : '#E2E8F0'}`,
                color:        range === d ? '#0066FF' : '#6B7280',
                padding:      '6px 14px',
                borderRadius: 4,
                cursor:       'pointer',
                fontFamily:   'Inter, sans-serif',
                fontSize:     12,
                fontWeight:   range === d ? 600 : 400,
                transition:   'all 0.2s',
              }}
            >
              {d}d
            </button>
          ))}
          <button className="run-audit-btn" onClick={initAndConnect} disabled={loading}>
            {loading ? 'Loading…' : accessToken ? '↻ Refresh' : '▶ Load Data'}
          </button>
          <button
            onClick={clearCreds}
            style={{ background: 'none', border: '1px solid #E2E8F0', color: '#9CA3AF', padding: '6px 12px', borderRadius: 4, cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: 12, transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#ff6b6b'; e.currentTarget.style.color = '#ff6b6b' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.color = '#9CA3AF' }}
          >
            Disconnect
          </button>
        </div>
      </div>

      {error && <div className="fetch-error">{error}</div>}

      {/* Not yet loaded */}
      {!gaData && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <div className="empty-title">Ready to Connect</div>
          <div className="empty-desc">
            Click <strong>Load Data</strong> to authenticate with Google and fetch your GA4 insights.
          </div>
          <button className="btn-connect" style={{ marginTop: 8 }} onClick={initAndConnect}>
            ▶ Load Data
          </button>
        </div>
      )}

      {loading && (
        <div className="progress-container" style={{ justifyContent: 'center', padding: '40px 0' }}>
          <div style={{ color: '#6B7280', fontFamily: 'Inter, sans-serif', fontSize: 13 }}>Fetching analytics data…</div>
        </div>
      )}

      {/* ── DATA ── */}
      {gaData && !loading && (
        <>
          {/* KPI cards */}
          <div className="kpi-grid">
            {[
              { label: 'Sessions',   value: gaData.totSessions.toLocaleString(),  sub: `Last ${range} days`, color: '#0066FF' },
              { label: 'Pageviews',  value: gaData.totPageviews.toLocaleString(), sub: `Last ${range} days`, color: '#0066FF' },
              { label: 'Users',      value: gaData.totUsers.toLocaleString(),     sub: `Last ${range} days`, color: '#4ade80' },
              { label: 'Avg Bounce', value: gaData.avgBounce + '%',               sub: 'Site average',       color: '#FFB800' },
            ].map(card => (
              <div key={card.label} className="kpi-card" style={{ cursor: 'default' }}>
                <div className="kpi-label">{card.label}</div>
                <div className="kpi-value" style={{ color: card.color, fontSize: 28 }}>{card.value}</div>
                <div className="kpi-subtitle" style={{ marginTop: 6 }}>{card.sub}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid #E2E8F0' }}>
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  background:   'none',
                  border:       'none',
                  borderBottom: activeTab === tab ? '2px solid #0066FF' : '2px solid transparent',
                  color:        activeTab === tab ? '#333344' : '#9CA3AF',
                  padding:      '10px 18px',
                  cursor:       'pointer',
                  fontFamily:   'Archivo, sans-serif',
                  fontSize:     13,
                  fontWeight:   activeTab === tab ? 600 : 400,
                  textTransform: 'capitalize',
                  transition:   'all 0.2s',
                  marginBottom: '-1px',
                }}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Overview */}
          {activeTab === 'overview' && (
            <div className="charts-grid">
              <div className="chart-card">
                <div className="chart-title">Sessions — Last {range} Days</div>
                <BarChart labels={gaData.labels} values={gaData.sessions} color="#0066FF" />
                <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#9CA3AF', marginTop: 8, textAlign: 'center' }}>
                  {gaData.totSessions.toLocaleString()} total sessions
                </div>
              </div>
              <div className="chart-card">
                <div className="chart-title">Pageviews — Last {range} Days</div>
                <BarChart labels={gaData.labels} values={gaData.pageviews} color="#0066FF" />
                <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#9CA3AF', marginTop: 8, textAlign: 'center' }}>
                  {gaData.totPageviews.toLocaleString()} total pageviews
                </div>
              </div>
            </div>
          )}

          {/* Top Pages */}
          {activeTab === 'top pages' && (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Page</th>
                    <th>Sessions</th>
                    <th>Avg Time</th>
                    <th>Bounce Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {gaData.topPages.map((page, i) => (
                    <tr key={page.path} style={{ cursor: 'default' }}>
                      <td style={{ color: '#9CA3AF', fontSize: 12 }}>{i + 1}</td>
                      <td>
                        <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, color: '#333344', marginBottom: 2 }}>{page.title}</div>
                        <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#9CA3AF' }}>{page.path}</div>
                      </td>
                      <td style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 600, color: '#0066FF' }}>{page.sessions.toLocaleString()}</td>
                      <td style={{ color: '#6B7280' }}>{page.avgTime}</td>
                      <td>
                        <span style={{
                          fontFamily: 'Archivo, sans-serif', fontSize: 12, fontWeight: 600,
                          color: parseFloat(page.bounce) < 35 ? '#4ade80' : parseFloat(page.bounce) < 55 ? '#FFB800' : '#ff6b6b',
                        }}>
                          {page.bounce}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Channels */}
          {activeTab === 'channels' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {gaData.channels.map(ch => {
                const pct = gaData.totalChannelSessions
                  ? Math.round((ch.sessions / gaData.totalChannelSessions) * 100)
                  : 0
                return (
                  <div key={ch.name} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 500, color: '#333344' }}>{ch.name}</span>
                      <span style={{ fontFamily: 'Archivo, sans-serif', fontSize: 13, fontWeight: 700, color: ch.color }}>{ch.sessions.toLocaleString()}</span>
                    </div>
                    <div style={{ height: 6, background: '#E2E8F0', borderRadius: 3, overflow: 'hidden', marginBottom: 6 }}>
                      <div style={{ width: pct + '%', height: '100%', background: ch.color, borderRadius: 3, transition: 'width 0.6s ease' }} />
                    </div>
                    <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#9CA3AF' }}>{pct}% of total traffic</div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
