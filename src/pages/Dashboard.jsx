import { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

// ── SVG Icon Library ──────────────────────────────────────────────────────────
const Icon = {
  link: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
    </svg>
  ),
  fileText: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  ),
  layout: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <line x1="3" y1="9" x2="21" y2="9"/>
      <line x1="9" y1="21" x2="9" y2="9"/>
    </svg>
  ),
  alertTriangle: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/>
      <line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  ),
  arrowUpRight: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="7" y1="17" x2="17" y2="7"/>
      <polyline points="7 7 17 7 17 17"/>
    </svg>
  ),
  trendUp: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
      <polyline points="17 6 23 6 23 12"/>
    </svg>
  ),
  barChart2: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/>
      <line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  ),
  activity: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  ),
  xCircle: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="15" y1="9" x2="9" y2="15"/>
      <line x1="9" y1="9" x2="15" y2="15"/>
    </svg>
  ),
  search: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/>
      <line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  lock: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  ),
  flag: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/>
      <line x1="4" y1="22" x2="4" y2="15"/>
    </svg>
  ),
  refreshCw: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10"/>
      <polyline points="1 20 1 14 7 14"/>
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
    </svg>
  ),
  grid: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  ),
  shield: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  clock: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  check: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
}

// ── SEO Health Ring Gauge ─────────────────────────────────────────────────────
function HealthGauge({ score }) {
  const radius = 52
  const circ   = 2 * Math.PI * radius
  const dash   = (Math.min(100, Math.max(0, score)) / 100) * circ
  const color  = score >= 70 ? '#4ade80' : score >= 40 ? '#FFB800' : '#ff6b6b'
  const label  = score >= 70 ? 'Good' : score >= 40 ? 'Fair' : 'Poor'
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ position: 'relative', width: 124, height: 124 }}>
        <svg width="124" height="124" viewBox="0 0 124 124">
          <circle cx="62" cy="62" r={radius} fill="none" stroke="#F5F7FB" strokeWidth="10"/>
          <circle
            cx="62" cy="62" r={radius} fill="none"
            stroke={color} strokeWidth="10"
            strokeDasharray={`${dash} ${circ}`}
            strokeLinecap="round"
            transform="rotate(-90 62 62)"
            style={{ transition: 'stroke-dasharray 1s ease' }}
          />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: 'Archivo, sans-serif', fontSize: 28, fontWeight: 700, color: '#333344', lineHeight: 1 }}>{score}</div>
          <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>/100</div>
        </div>
      </div>
      <div style={{
        fontFamily: 'Archivo, sans-serif', fontSize: 12, fontWeight: 700,
        color, background: `${color}15`, padding: '3px 12px', borderRadius: 20,
      }}>{label}</div>
    </div>
  )
}

// ── Recently Modified Row ─────────────────────────────────────────────────────
function RecentRow({ page, onRowClick, isLast }) {
  const TYPE_COLOR = { blog: '#ff6b6b', landing: '#4ade80', product: '#0066FF', solution: '#a855f7', resource: '#FFB800', other: '#9CA3AF' }
  const FRESH_STYLE = {
    Fresh:   { bg: 'rgba(74,222,128,0.1)',  color: '#16a34a' },
    Aging:   { bg: 'rgba(255,184,0,0.1)',   color: '#d97706' },
    Stale:   { bg: 'rgba(255,107,107,0.1)', color: '#dc2626' },
    Unknown: { bg: 'rgba(156,163,175,0.1)', color: '#6B7280' },
  }
  const fs = FRESH_STYLE[page.freshness] || FRESH_STYLE.Unknown
  const slug = (page.wpTitle || page.url.split('/').filter(Boolean).pop() || page.url).slice(0, 36)
  return (
    <div
      onClick={() => onRowClick && onRowClick(page)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 0',
        borderBottom: isLast ? 'none' : '1px solid #F5F7FB',
        cursor: 'pointer', transition: 'opacity 0.15s',
      }}
      onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
      onMouseLeave={e => e.currentTarget.style.opacity = '1'}
    >
      <div style={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, background: TYPE_COLOR[page.type] || '#9CA3AF' }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#333344', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {slug}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2, fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#9CA3AF' }}>
          {Icon.clock}
          {page.daysAgo != null ? `${page.daysAgo}d ago` : 'Unknown'} · {page.section || page.type}
        </div>
      </div>
      <div style={{ fontFamily: 'Archivo, sans-serif', fontSize: 11, fontWeight: 600, padding: '2px 9px', borderRadius: 20, background: fs.bg, color: fs.color, flexShrink: 0 }}>
        {page.freshness}
      </div>
    </div>
  )
}

// ── Content Freshness Stat Bar ────────────────────────────────────────────────
function StatBar({ label, count, total, color }) {
  const pct = total ? Math.round((count / total) * 100) : 0
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#6B7280' }}>{label}</span>
        </div>
        <span style={{ fontFamily: 'Archivo, sans-serif', fontSize: 12, fontWeight: 700, color }}>{count.toLocaleString()} <span style={{ fontWeight: 400, color: '#9CA3AF' }}>({pct}%)</span></span>
      </div>
      <div style={{ height: 5, background: '#F5F7FB', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 4, transition: 'width 0.8s ease' }} />
      </div>
    </div>
  )
}

// ── Main Dashboard Component ──────────────────────────────────────────────────
export default function Dashboard({ allPages, childSitemaps, onNavigate, onRowClick }) {
  const freshnessRef = useRef(null)
  const typeRef      = useRef(null)
  const sitemapRef   = useRef(null)
  const charts       = useRef({})

  // ── Computed stats ──
  const totalCount   = allPages.length
  const blogCount    = allPages.filter(p => p.type === 'blog').length
  const landingCount = allPages.filter(p => p.type === 'landing').length
  const staleCount   = allPages.filter(p => p.freshness === 'Stale').length
  const freshCount   = allPages.filter(p => p.freshness === 'Fresh').length
  const agingCount   = allPages.filter(p => p.freshness === 'Aging').length
  const unknownCount = allPages.filter(p => p.freshness === 'Unknown').length
  const freshPct     = totalCount ? Math.round((freshCount / totalCount) * 100) : 0

  // ── SEO health score ──
  const stalePenalty   = totalCount ? (staleCount / totalCount) * 40 : 0
  const agingPenalty   = totalCount ? (agingCount / totalCount) * 15 : 0
  const unknownPenalty = totalCount ? (unknownCount / totalCount) * 10 : 0
  const healthScore    = Math.max(0, Math.round(100 - stalePenalty - agingPenalty - unknownPenalty))

  // ── Recently modified ──
  const recentPages = [...allPages]
    .filter(p => p.daysAgo != null)
    .sort((a, b) => a.daysAgo - b.daysAgo)
    .slice(0, 6)

  // ── Charts ──
  useEffect(() => {
    Object.values(charts.current).forEach(c => c.destroy())
    charts.current = {}
    if (!allPages.length) return

    // Content Freshness donut
    if (freshnessRef.current) {
      const data = [
        { l: 'Fresh',   v: freshCount,   c: '#4ade80' },
        { l: 'Aging',   v: agingCount,   c: '#FFB800' },
        { l: 'Stale',   v: staleCount,   c: '#ff6b6b' },
        { l: 'Unknown', v: unknownCount, c: '#9CA3AF' },
      ].filter(x => x.v > 0)
      charts.current.freshness = new Chart(freshnessRef.current, {
        type: 'doughnut',
        data: {
          labels: data.map(x => x.l),
          datasets: [{ data: data.map(x => x.v), backgroundColor: data.map(x => x.c), borderColor: '#FFFFFF', borderWidth: 3 }],
        },
        options: {
          responsive: true, maintainAspectRatio: false, cutout: '70%',
          plugins: {
            legend: { position: 'bottom', labels: { color: '#6B7280', font: { size: 11, family: 'Inter, sans-serif' }, padding: 14, usePointStyle: true, pointStyleWidth: 8 } },
          },
        },
      })
    }

    // Page Types donut
    if (typeRef.current) {
      const raw = [
        { l: 'Blog',     t: 'blog',     c: '#ff6b6b' },
        { l: 'Landing',  t: 'landing',  c: '#4ade80' },
        { l: 'Product',  t: 'product',  c: '#0066FF' },
        { l: 'Solution', t: 'solution', c: '#a855f7' },
        { l: 'Resource', t: 'resource', c: '#FFB800' },
        { l: 'Other',    t: 'other',    c: '#9CA3AF' },
      ].map(x => ({ ...x, v: allPages.filter(p => p.type === x.t).length })).filter(x => x.v > 0)
      charts.current.type = new Chart(typeRef.current, {
        type: 'doughnut',
        data: {
          labels: raw.map(x => x.l),
          datasets: [{ data: raw.map(x => x.v), backgroundColor: raw.map(x => x.c), borderColor: '#FFFFFF', borderWidth: 3 }],
        },
        options: {
          responsive: true, maintainAspectRatio: false, cutout: '70%',
          plugins: {
            legend: { position: 'bottom', labels: { color: '#6B7280', font: { size: 11, family: 'Inter, sans-serif' }, padding: 14, usePointStyle: true, pointStyleWidth: 8 } },
          },
        },
      })
    }

    // URLs per Sitemap bar
    if (sitemapRef.current && (childSitemaps?.length > 0)) {
      const sourceMap = {}
      allPages.forEach(p => { sourceMap[p.source] = (sourceMap[p.source] || 0) + 1 })
      const sorted = Object.entries(sourceMap).sort((a, b) => b[1] - a[1]).slice(0, 10)
      charts.current.sitemap = new Chart(sitemapRef.current, {
        type: 'bar',
        data: {
          labels: sorted.map(([k]) => k.replace('sitemap-', '').replace(/-sitemap$/, '')),
          datasets: [{
            label: 'URLs',
            data: sorted.map(([, v]) => v),
            backgroundColor: 'rgba(0,102,255,0.12)',
            borderColor: '#0066FF',
            borderWidth: 2,
            borderRadius: 6,
            borderSkipped: false,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: '#9CA3AF', font: { size: 10, family: 'Inter, sans-serif' } }, grid: { display: false }, border: { display: false } },
            y: { ticks: { color: '#9CA3AF', font: { family: 'Inter, sans-serif' } }, grid: { color: '#F5F7FB' }, border: { display: false }, beginAtZero: true },
          },
        },
      })
    }

    return () => { Object.values(charts.current).forEach(c => c.destroy()) }
  }, [allPages, childSitemaps])

  // ── Empty State ──
  if (allPages.length === 0) {
    return (
      <div className="empty-state">
        <div style={{ width: 64, height: 64, borderRadius: 16, background: 'rgba(0,102,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0066FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
          </svg>
        </div>
        <div className="empty-title">No Data Loaded</div>
        <div className="empty-desc">Connect via WordPress to populate your dashboard.</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-connect" onClick={() => onNavigate('wp-connect')}>WordPress Connect →</button>
        </div>
      </div>
    )
  }

  // ── KPI card data ──
  const KPI_CARDS = [
    {
      label: 'Total URLs', value: totalCount.toLocaleString(),
      sub: 'via WordPress API',
      icon: Icon.link, accent: '#0066FF', primary: true, page: 'all-urls',
    },
    {
      label: 'Blog Posts', value: blogCount.toLocaleString(),
      sub: `${totalCount ? Math.round((blogCount / totalCount) * 100) : 0}% of content`,
      icon: Icon.fileText, accent: '#0066FF', page: 'blog-posts',
    },
    {
      label: 'Landing Pages', value: landingCount.toLocaleString(),
      sub: `${totalCount ? Math.round((landingCount / totalCount) * 100) : 0}% of content`,
      icon: Icon.layout, accent: '#4ade80', page: 'landing-pages',
    },
    {
      label: 'Stale Pages', value: staleCount.toLocaleString(),
      sub: 'Need updating',
      icon: Icon.alertTriangle, accent: '#ff6b6b', page: 'issues',
    },
  ]

  // ── Quick action data ──
  const QUICK_ACTIONS = [
    { label: 'View SEO Report',    icon: Icon.barChart2, page: 'seo-report',       color: '#0066FF', bg: 'rgba(0,102,255,0.05)'   },
    { label: 'Google Analytics',   icon: Icon.activity,  page: 'google-analytics', color: '#4ade80', bg: 'rgba(74,222,128,0.05)'  },
    { label: 'Check Broken Links', icon: Icon.xCircle,   page: 'broken-links',     color: '#ff6b6b', bg: 'rgba(255,107,107,0.05)' },
    { label: 'Index Status',       icon: Icon.search,    page: 'index-status',     color: '#FFB800', bg: 'rgba(255,184,0,0.05)'   },
    { label: 'Drafts & Private',   icon: Icon.lock,      page: 'drafts-private',   color: '#a855f7', bg: 'rgba(168,85,247,0.05)'  },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>

      {/* ── Page Header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>Dashboard</h2>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#6B7280' }}>
            Plan, prioritize and optimize your Rozper content strategy.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button
            onClick={() => onNavigate('seo-report')}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#333344', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#0066FF'; e.currentTarget.style.color = '#0066FF' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.color = '#333344' }}
          >
            {Icon.flag} Full Report
          </button>
          <button
            onClick={() => onNavigate('wp-connect')}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', background: '#0066FF', border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: 'Archivo, sans-serif', fontWeight: 600, fontSize: 13, color: '#FFFFFF', transition: 'background 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.background = '#0052CC'}
            onMouseLeave={e => e.currentTarget.style.background = '#0066FF'}
          >
            {Icon.refreshCw} Refresh
          </button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {KPI_CARDS.map(card => (
          <div
            key={card.label}
            onClick={() => onNavigate(card.page)}
            style={{
              background: card.primary ? 'linear-gradient(135deg, #0066FF 0%, #0052CC 100%)' : '#FFFFFF',
              border: card.primary ? 'none' : '1px solid #E2E8F0',
              borderRadius: 14,
              padding: '20px 20px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: card.primary ? '0 6px 20px rgba(0,102,255,0.28)' : '0 1px 3px rgba(0,0,0,0.06)',
              position: 'relative',
              overflow: 'hidden',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-3px)'
              e.currentTarget.style.boxShadow = card.primary ? '0 10px 28px rgba(0,102,255,0.38)' : '0 6px 16px rgba(0,0,0,0.1)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = card.primary ? '0 6px 20px rgba(0,102,255,0.28)' : '0 1px 3px rgba(0,0,0,0.06)'
            }}
          >
            {/* Icon + Arrow row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: card.primary ? 'rgba(255,255,255,0.18)' : `${card.accent}12`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: card.primary ? '#FFFFFF' : card.accent,
              }}>
                {card.icon}
              </div>
              <div style={{ color: card.primary ? 'rgba(255,255,255,0.6)' : '#C4CDD8', display: 'flex' }}>
                {Icon.arrowUpRight}
              </div>
            </div>

            {/* Value */}
            <div style={{
              fontFamily: 'Archivo, sans-serif', fontSize: 34, fontWeight: 700, lineHeight: 1,
              color: card.primary ? '#FFFFFF' : '#0A0A1A', marginBottom: 6,
            }}>
              {card.value}
            </div>

            {/* Label */}
            <div style={{
              fontFamily: 'Archivo, sans-serif', fontSize: 13, fontWeight: 600,
              color: card.primary ? 'rgba(255,255,255,0.88)' : '#333344', marginBottom: 8,
            }}>
              {card.label}
            </div>

            {/* Trend sub */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'Inter, sans-serif', fontSize: 12, color: card.primary ? 'rgba(255,255,255,0.6)' : '#9CA3AF' }}>
              <span style={{ display: 'flex', color: card.primary ? 'rgba(255,255,255,0.85)' : '#4ade80' }}>{Icon.trendUp}</span>
              {card.sub}
            </div>

            {/* Decorative bg circles */}
            {card.primary && <>
              <div style={{ position: 'absolute', bottom: -22, right: -22, width: 88, height: 88, borderRadius: '50%', background: 'rgba(255,255,255,0.07)', pointerEvents: 'none' }} />
              <div style={{ position: 'absolute', bottom: -44, right: -44, width: 130, height: 130, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
            </>}
          </div>
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>

        {/* Content Freshness */}
        <div className="chart-card" style={{ borderRadius: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="chart-title" style={{ marginBottom: 0 }}>Content Freshness</div>
            <div style={{
              fontFamily: 'Archivo, sans-serif', fontSize: 11, fontWeight: 700,
              color: freshPct >= 50 ? '#16a34a' : '#d97706',
              background: freshPct >= 50 ? 'rgba(74,222,128,0.1)' : 'rgba(255,184,0,0.1)',
              padding: '3px 10px', borderRadius: 20,
            }}>
              {freshPct}% fresh
            </div>
          </div>
          <div style={{ height: 210 }}><canvas ref={freshnessRef} /></div>
        </div>

        {/* Page Types */}
        <div className="chart-card" style={{ borderRadius: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="chart-title" style={{ marginBottom: 0 }}>Page Types</div>
            <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#9CA3AF' }}>{totalCount.toLocaleString()} total</div>
          </div>
          <div style={{ height: 210 }}><canvas ref={typeRef} /></div>
        </div>

        {/* SEO Health */}
        <div className="chart-card" style={{ borderRadius: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="chart-title" style={{ marginBottom: 0 }}>SEO Health</div>
            <button
              onClick={() => onNavigate('seo-report')}
              style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#0066FF', background: 'rgba(0,102,255,0.06)', border: '1px solid rgba(0,102,255,0.15)', borderRadius: 6, padding: '3px 10px', cursor: 'pointer' }}
            >
              Full Report
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <HealthGauge score={healthScore} />
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Fresh pages',   count: freshCount,   color: '#4ade80', note: freshPct >= 50 ? 'Healthy' : 'Needs attention' },
                { label: 'Aging pages',   count: agingCount,   color: '#FFB800', note: agingCount > 0 ? `${agingCount} pages` : 'None' },
                { label: 'Stale pages',   count: staleCount,   color: '#ff6b6b', note: staleCount > 0 ? `${staleCount} pages` : 'None' },
                { label: 'Unknown dates', count: unknownCount, color: '#9CA3AF', note: unknownCount > 0 ? `${unknownCount} pages` : 'None' },
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid #F5F7FB' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: row.color, flexShrink: 0 }} />
                    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#6B7280' }}>{row.label}</span>
                  </div>
                  <span style={{ fontFamily: 'Archivo, sans-serif', fontSize: 12, fontWeight: 600, color: row.color }}>{row.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 0.85fr', gap: 16 }}>

        {/* URLs per Sitemap */}
        <div className="chart-card" style={{ borderRadius: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="chart-title" style={{ marginBottom: 0 }}>URLs per Sitemap File</div>
            <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#9CA3AF' }}>
              {(childSitemaps || []).length} sitemaps
            </div>
          </div>

          {(childSitemaps || []).length > 0 ? (
            <div style={{ height: 220 }}><canvas ref={sitemapRef} /></div>
          ) : (
            /* Fallback: Content type breakdown bars when no child sitemaps */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 4 }}>
              <StatBar label="Blog Posts"    count={blogCount}    total={totalCount} color="#ff6b6b" />
              <StatBar label="Landing Pages" count={landingCount} total={totalCount} color="#4ade80" />
              <StatBar label="Products"      count={allPages.filter(p=>p.type==='product').length}  total={totalCount} color="#0066FF" />
              <StatBar label="Solutions"     count={allPages.filter(p=>p.type==='solution').length} total={totalCount} color="#a855f7" />
              <StatBar label="Resources"     count={allPages.filter(p=>p.type==='resource').length} total={totalCount} color="#FFB800" />
              <StatBar label="Other"         count={allPages.filter(p=>p.type==='other').length}    total={totalCount} color="#9CA3AF" />
            </div>
          )}
        </div>

        {/* Recently Modified */}
        <div className="chart-card" style={{ borderRadius: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div className="chart-title" style={{ marginBottom: 0 }}>Recently Modified</div>
            <button
              onClick={() => onNavigate('all-urls')}
              style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#0066FF', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              View all →
            </button>
          </div>

          {recentPages.length > 0
            ? recentPages.map((page, i) => (
                <RecentRow
                  key={page.id ?? i}
                  page={page}
                  onRowClick={onRowClick}
                  isLast={i === recentPages.length - 1}
                />
              ))
            : (
              <div style={{ paddingTop: 32, textAlign: 'center', fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#9CA3AF' }}>
                No modified dates available
              </div>
            )}
        </div>

        {/* Quick Actions */}
        <div className="chart-card" style={{ borderRadius: 14 }}>
          <div className="chart-title" style={{ marginBottom: 14 }}>Quick Actions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {QUICK_ACTIONS.map(action => (
              <button
                key={action.page}
                onClick={() => onNavigate(action.page)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 14px',
                  background: action.bg,
                  border: `1px solid ${action.color}20`,
                  borderRadius: 9,
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left',
                  transition: 'all 0.15s',
                  color: action.color,
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 13,
                  fontWeight: 500,
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = `${action.color}15`
                  e.currentTarget.style.borderColor = `${action.color}40`
                  e.currentTarget.style.transform = 'translateX(2px)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = action.bg
                  e.currentTarget.style.borderColor = `${action.color}20`
                  e.currentTarget.style.transform = 'translateX(0)'
                }}
              >
                <span style={{ flexShrink: 0 }}>{action.icon}</span>
                {action.label}
                <span style={{ marginLeft: 'auto', opacity: 0.4, fontSize: 11 }}>→</span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}