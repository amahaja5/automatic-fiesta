export default function SummaryPanel({ username, tweetCount, summary }) {
  return (
    <div className="summary-panel">
      <div className="summary-meta">
        <span className="summary-username">@{username}</span>
        <span className="summary-count">{tweetCount.toLocaleString()} tweets analyzed</span>
      </div>
      <p className="summary-text">{summary}</p>
    </div>
  )
}
