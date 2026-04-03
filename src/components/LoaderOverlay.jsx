export default function LoaderOverlay({ visible, text, subText, progress }) {
  if (!visible) return null

  return (
    <div className="loader-overlay">
      <div className="loader-spinner" />
      {text && <div className="loader-text">{text}</div>}
      {progress != null && (
        <div style={{ width: 280 }}>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        </div>
      )}
      {subText && <div className="loader-sub">{subText}</div>}
    </div>
  )
}
