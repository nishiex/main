import { useState } from 'react'
import { useCredentials } from '../context/CredentialsContext'
import { testConnection } from '../utils/wordpress'

export default function WordPressSettings({ onConnect, onClear, isConnecting, totalUrls, wpSiteUrl }) {
  const { wpSiteUrl: cfgUrl, wpUsername, wpPassword } = useCredentials()
  const WP_CREDS = { url: cfgUrl, username: wpUsername, appPassword: wpPassword }
  const [testing, setTesting] = useState(false)
  const [result,  setResult]  = useState(
    totalUrls > 0 && wpSiteUrl
      ? { type: 'success', message: `✓ Connected — ${totalUrls.toLocaleString()} items loaded from ${wpSiteUrl}` }
      : null
  )

  const handleReconnect = async () => {
    setTesting(true)
    setResult({ type: 'info', message: 'Testing connection to rozper.com…' })
    try {
      const { count } = await testConnection()
      setResult({ type: 'success', message: `API reachable — ${count.toLocaleString()} posts found. Reloading site data…` })
      const url  = WP_CREDS.url.trim().replace(/\/$/, '')
      const auth = WP_CREDS.username
        ? { username: WP_CREDS.username, password: WP_CREDS.appPassword }
        : null
      onConnect(url, auth)
    } catch (err) {
      setResult({ type: 'error', message: err.message })
    } finally {
      setTesting(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* ── Header ── */}
      <div>
        <h2>Site Settings</h2>
        <p style={{ color: '#6B7280', fontFamily: 'Inter, sans-serif', fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
          Connected to <strong style={{ color: '#0066FF' }}>rozper.com</strong> using a hardcoded application password.
          Data is fetched live from the WordPress REST API on every load.
        </p>
      </div>

      {/* ── Connection form ── */}
      <div className="settings-form">
        <div className="settings-section-title">Site Connection</div>

        <div className="form-group">
          <label className="form-label">WordPress Site URL</label>
          <input
            type="url"
            className="form-input"
            value={WP_CREDS.url}
            readOnly
            style={{ opacity: 0.6, cursor: 'not-allowed' }}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Username</label>
          <input
            type="text"
            className="form-input"
            value={WP_CREDS.username}
            readOnly
            style={{ opacity: 0.6, cursor: 'not-allowed' }}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Application Password</label>
          <input
            type="password"
            className="form-input"
            value={WP_CREDS.appPassword}
            readOnly
            style={{ opacity: 0.6, cursor: 'not-allowed' }}
          />
          <span className="form-hint">
            Credentials are hardcoded — contact your developer to update them.
          </span>
        </div>

        <div className="form-actions">
          <button
            className="btn-connect"
            onClick={handleReconnect}
            disabled={testing || isConnecting}
          >
            {(testing || isConnecting) ? 'Testing…' : 'Re-test & Reload'}
          </button>
          {totalUrls > 0 && (
            <button className="btn-clear" onClick={onClear}>
              Clear Data
            </button>
          )}
        </div>

        {result && (
          <div className={`connect-result ${result.type}`}>{result.message}</div>
        )}
      </div>

      {/* ── How it works ── */}
      <div style={{ maxWidth: 560 }}>
        <div className="settings-section-title" style={{ marginBottom: 12 }}>How It Works</div>
        <div className="chart-card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#6B7280', lineHeight: 1.6 }}>
            <div>
              <span style={{ color: '#0066FF', fontFamily: 'Archivo, sans-serif', fontWeight: 600 }}>1. Connection Test</span>
              <br />
              Hits <code style={{ color: '#333344' }}>/wp-json/wp/v2/users/me</code> to verify credentials before fetching content.
            </div>
            <div>
              <span style={{ color: '#0066FF', fontFamily: 'Archivo, sans-serif', fontWeight: 600 }}>2. Posts & Pages</span>
              <br />
              Fetches all published posts and pages via <code style={{ color: '#333344' }}>/wp-json/wp/v2/</code>, paginated automatically.
            </div>
            <div>
              <span style={{ color: '#0066FF', fontFamily: 'Archivo, sans-serif', fontWeight: 600 }}>3. Drafts & Private</span>
              <br />
              Authenticated requests also pull draft and private content for the Drafts view.
            </div>
            <div>
              <span style={{ color: '#0066FF', fontFamily: 'Archivo, sans-serif', fontWeight: 600 }}>4. Proxy</span>
              <br />
              All API calls are routed through the Vite dev-server proxy to avoid CORS — no server changes needed.
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
