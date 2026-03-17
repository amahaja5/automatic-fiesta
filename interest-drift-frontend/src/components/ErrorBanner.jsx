export default function ErrorBanner({ error, onDismiss }) {
  if (!error) return null
  return (
    <div className="error-banner" role="alert">
      <span>{error}</span>
      <button className="error-dismiss" onClick={onDismiss} aria-label="Dismiss">×</button>
    </div>
  )
}
