import { useState } from 'react'

const DEFAULT_SITEMAP = 'https://www.rozper.com/sitemap_index.xml'

export default function SitemapSettings({ sitemapUrl, onFetch, onClear, isFetching, fetchError, childSitemaps, totalUrls }) {
  const [inputUrl, setInputUrl] = useState(sitemapUrl || DEFAULT_SITEMAP)

  const handleFetch = () => {
    const url = inputUrl.trim()
    if (!url.startsWith('http')) {
      return
    }
    onFetch(url)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2>Sitemap Settings</h2>
        <p style={{ color: '#9CA3AF', fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
          Enter a sitemap index URL to fetch all child sitemaps and load URLs into the dashboard.
          The app uses a CORS proxy to fetch the XML data.
        </p>
      </div>

      <div className="settings-form">
        <div className="settings-section-title">Sitemap Source</div>

        <div className="form-group">
          <label className="form-label">Sitemap Index URL</label>
          <input
            type="url"
            className="form-input"
            value={inputUrl}
            onChange={e => setInputUrl(e.target.value)}
            placeholder="https://www.rozper.com/sitemap_index.xml"
            autoComplete="off"
          />
          <span className="form-hint">
            Enter the root sitemap index URL. For Rozper, this is{' '}
            <code style={{ color: '#0066FF', background: 'rgba(0,102,255,0.08)', padding: '2px 6px', borderRadius: 3 }}>
              https://www.rozper.com/sitemap_index.xml
            </code>
            <br />
            The app will automatically discover and fetch all child sitemaps.
          </span>
        </div>

        <div className="form-actions">
          <button
            className="btn-connect"
            onClick={handleFetch}
            disabled={isFetching || !inputUrl.trim().startsWith('http')}
          >
            {isFetching ? 'Fetching Sitemaps…' : 'Fetch Sitemap'}
          </button>
          {totalUrls > 0 && (
            <button className="btn-clear" onClick={onClear}>
              Clear Data
            </button>
          )}
        </div>

        {fetchError && (
          <div className="connect-result error">{fetchError}</div>
        )}

        {totalUrls > 0 && !isFetching && (
          <div className="connect-result success">
            ✓ Loaded {totalUrls.toLocaleString()} URLs from {childSitemaps?.length || 0} child sitemaps.
          </div>
        )}
      </div>

      {childSitemaps?.length > 0 && (
        <div style={{ maxWidth: 560 }}>
          <div className="settings-section-title" style={{ marginBottom: 12 }}>
            Child Sitemaps ({childSitemaps.length})
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Sitemap URL</th>
                </tr>
              </thead>
              <tbody>
                {childSitemaps.map((url, i) => (
                  <tr key={url}>
                    <td style={{ color: '#B0B8C4', width: 40 }}>{i + 1}</td>
                    <td style={{ wordBreak: 'break-all' }}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="detail-url-link"
                        onClick={e => e.stopPropagation()}
                      >
                        {url}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div style={{ maxWidth: 560 }}>
        <div className="settings-section-title" style={{ marginBottom: 12 }}>How It Works</div>
        <div className="chart-card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13, color: '#6B7280', lineHeight: 1.6 }}>
            <div>
              <span style={{ color: '#0066FF', fontWeight: 600 }}>1. Sitemap Index</span>
              <br />
              The app fetches the root sitemap index XML, which lists all child sitemap files.
            </div>
            <div>
              <span style={{ color: '#0066FF', fontWeight: 600 }}>2. Child Sitemaps</span>
              <br />
              Each child sitemap is fetched in parallel batches and parsed for URLs, lastmod dates, priority, and changefreq.
            </div>
            <div>
              <span style={{ color: '#0066FF', fontWeight: 600 }}>3. Analysis</span>
              <br />
              URLs are classified by type (blog, landing, product, etc.) and freshness based on lastmod dates.
            </div>
            <div>
              <span style={{ color: '#0066FF', fontWeight: 600 }}>4. CORS Proxy</span>
              <br />
              In development mode, the Vite dev server proxies requests to avoid browser CORS restrictions.
              In production, the app falls back to the allorigins.win public proxy.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
