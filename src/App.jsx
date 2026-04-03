import { useState, useEffect, useCallback } from 'react'
import { useCredentials } from './context/CredentialsContext'
import Sidebar           from './components/Sidebar'
import LoaderOverlay     from './components/LoaderOverlay'
import DetailPanel       from './components/DetailPanel'
import Dashboard         from './pages/Dashboard'
import UrlTable          from './pages/UrlTable'
import Issues            from './pages/Issues'
import WordPressSettings from './pages/WordPressSettings'
import SEOReport         from './pages/SEOReport'
import GoogleAnalytics   from './pages/GoogleAnalytics'
import BrokenLinks       from './pages/BrokenLinks'
import IndexStatus       from './pages/IndexStatus'
import DraftsPrivate     from './pages/DraftsPrivate'
import Semrush           from './pages/Semrush'
import AhrefsPage        from './pages/Ahrefs'
import ContentView       from './pages/ContentView'
import Pages             from './pages/Pages'
import { fetchWordPressContent, fetchDraftsAndPrivate } from './utils/wordpress'
// credentials available via useCredentials() hook (CredentialsProvider wraps the app)

const WP_STORAGE_KEY = 'rozper_wp_data'

export default function App() {
  const { wpSiteUrl: configSiteUrl, wpUsername, wpPassword } = useCredentials()

  const [currentPage,      setCurrentPage]      = useState('dashboard')
  const [allPages,         setAllPages]         = useState([])
  const [draftPages,       setDraftPages]       = useState([])
  const [loading,          setLoading]          = useState(false)
  const [loaderText,       setLoaderText]       = useState('')
  const [loaderSub,        setLoaderSub]        = useState('')
  const [loaderProgress,   setLoaderProgress]   = useState(null)
  const [detailData,       setDetailData]       = useState(null)
  const [fetchError,       setFetchError]       = useState(null)
  const [connectionStatus, setConnectionStatus] = useState({ state: '', text: 'Not loaded' })
  const [wpSiteUrl,        setWpSiteUrl]        = useState('')
  const [wpAuth,           setWpAuth]           = useState(null)
  const [draftAuthError,   setDraftAuthError]   = useState(null)

  // ── WordPress connect ────────────────────────────────────────────────────────
  const handleWpConnect = useCallback(async (siteUrl, auth) => {
    setLoading(true)
    setFetchError(null)
    setLoaderProgress(0)
    setLoaderText('Connecting to WordPress…')
    setLoaderSub(siteUrl)
    setConnectionStatus({ state: 'loading', text: 'Fetching…' })

    try {
      // Public posts/pages need NO auth — auth only used for drafts/private
      const creds = {
        url:         siteUrl,
        username:    auth?.username    || '',
        appPassword: auth?.password    || '',
      }

      const [{ entries, errors }, draftResult] = await Promise.all([
        fetchWordPressContent(
          siteUrl,
          null,   // ← no auth on public endpoints
          (endpoint, page, total) => {
            setLoaderText(`Fetching ${endpoint}… (page ${page} / ${total})`)
            setLoaderSub(siteUrl)
            setLoaderProgress(page / total)
          }
        ),
        fetchDraftsAndPrivate(creds).catch(() => ({ results: [], authError: 'Network error fetching drafts' })),
      ])

      const drafts = draftResult?.results ?? []
      setAllPages(entries)
      setDraftPages(drafts)
      setDraftAuthError(draftResult?.authError ?? null)
      setWpSiteUrl(siteUrl)
      setWpAuth(auth)
      setConnectionStatus({ state: 'connected', text: `WP: ${entries.length.toLocaleString()} items` })

      try {
        localStorage.setItem(WP_STORAGE_KEY, JSON.stringify({ pages: entries, drafts, siteUrl, auth }))
      } catch { /* quota exceeded */ }

      if (errors.length > 0) {
        setFetchError(
          `Loaded ${entries.length.toLocaleString()} items. ` +
          `Some endpoints failed: ` +
          errors.map(e => `${e.endpoint} (${e.message})`).join(', ')
        )
      }

      setCurrentPage('dashboard')
    } catch (err) {
      console.error('WordPress fetch error:', err)
      setFetchError(`Failed to connect to WordPress: ${err.message}`)
      setConnectionStatus({ state: 'error', text: 'WP connection failed' })
    } finally {
      setLoading(false)
      setLoaderProgress(null)
    }
  }, [])

  // ── WordPress clear ──────────────────────────────────────────────────────────
  const handleWpClear = useCallback(() => {
    setAllPages([])
    setDraftPages([])
    setWpSiteUrl('')
    setWpAuth(null)
    setFetchError(null)
    setDraftAuthError(null)
    setConnectionStatus({ state: '', text: 'Not loaded' })
    try { localStorage.removeItem(WP_STORAGE_KEY) } catch {}
    setCurrentPage('wp-connect')
  }, [])

  // ── Auto-connect on mount ────────────────────────────────────────────────────
  // Always fetch fresh from WP on load — public endpoints need no auth.
  // Auth creds are passed for draft fetching but public content loads regardless.
  useEffect(() => {
    try { localStorage.removeItem(WP_STORAGE_KEY) } catch {}
    const url  = configSiteUrl.trim().replace(/\/$/, '')
    const auth = wpUsername
      ? { username: wpUsername, password: wpPassword }
      : null
    handleWpConnect(url, auth)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Navigate ─────────────────────────────────────────────────────────────────
  const handleNavigate = useCallback((page) => {
    setDetailData(null)
    setCurrentPage(page)
  }, [])

  return (
    <div className="container">
      <LoaderOverlay
        visible={loading}
        text={loaderText}
        subText={loaderSub}
        progress={loaderProgress}
      />

      <Sidebar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        connectionStatus={connectionStatus}
      />

      <div className="main-content">
        <div className="content-area">
          {fetchError && (
            <div className="fetch-error">{fetchError}</div>
          )}

          <div style={{ display: currentPage === 'dashboard' ? 'contents' : 'none' }}>
            <Dashboard
              allPages={allPages}
              childSitemaps={[]}
              onNavigate={handleNavigate}
              onRowClick={setDetailData}
            />
          </div>

          <div style={{ display: currentPage === 'all-urls' ? 'contents' : 'none' }}>
            <UrlTable
              allPages={allPages}
              typeFilter={null}
              section="all-urls"
              onRowClick={setDetailData}
            />
          </div>

          <div style={{ display: currentPage === 'blog-posts' ? 'contents' : 'none' }}>
            <UrlTable
              allPages={allPages}
              typeFilter="blog"
              section="blog-posts"
              onRowClick={setDetailData}
            />
          </div>

          <div style={{ display: currentPage === 'landing-pages' ? 'contents' : 'none' }}>
            <UrlTable
              allPages={allPages}
              typeFilter="landing"
              section="landing-pages"
              onRowClick={setDetailData}
            />
          </div>

          <div style={{ display: currentPage === 'drafts-private' ? 'contents' : 'none' }}>
            <DraftsPrivate
              draftPages={draftPages}
              authError={draftAuthError}
              onRowClick={setDetailData}
            />
          </div>

          <div style={{ display: currentPage === 'seo-report' ? 'contents' : 'none' }}>
            <SEOReport
              allPages={allPages}
              onRowClick={setDetailData}
            />
          </div>

          <div style={{ display: currentPage === 'google-analytics' ? 'contents' : 'none' }}>
            <GoogleAnalytics
              allPages={allPages}
            />
          </div>

          <div style={{ display: currentPage === 'index-status' ? 'contents' : 'none' }}>
            <IndexStatus
              allPages={allPages}
              onRowClick={setDetailData}
            />
          </div>

          <div style={{ display: currentPage === 'broken-links' ? 'contents' : 'none' }}>
            <BrokenLinks
              allPages={allPages}
              onRowClick={setDetailData}
            />
          </div>

          <div style={{ display: currentPage === 'issues' ? 'contents' : 'none' }}>
            <Issues
              allPages={allPages}
              onRowClick={setDetailData}
            />
          </div>

          <div style={{ display: currentPage === 'blogs-view' ? 'contents' : 'none' }}>
            <ContentView
              allPages={allPages}
              mode="blogs"
              onRowClick={setDetailData}
            />
          </div>

          <div style={{ display: currentPage === 'pages-view' ? 'contents' : 'none' }}>
            <Pages
              allPages={allPages}
              onRowClick={setDetailData}
            />
          </div>

          <div style={{ display: currentPage === 'semrush' ? 'contents' : 'none' }}>
            <Semrush />
          </div>

          <div style={{ display: currentPage === 'ahrefs' ? 'contents' : 'none' }}>
            <AhrefsPage />
          </div>

          <div style={{ display: currentPage === 'wp-connect' ? 'contents' : 'none' }}>
            <WordPressSettings
              wpSiteUrl={wpSiteUrl}
              onConnect={handleWpConnect}
              onClear={handleWpClear}
              isConnecting={loading}
              totalUrls={wpSiteUrl ? allPages.length : 0}
            />
          </div>
        </div>
      </div>

      <DetailPanel
        data={detailData}
        onClose={() => setDetailData(null)}
      />
    </div>
  )
}
