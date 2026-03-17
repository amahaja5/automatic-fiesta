const PALETTE = [
  '#6366f1', '#f59e0b', '#10b981', '#ef4444',
  '#3b82f6', '#ec4899', '#8b5cf6', '#14b8a6',
  '#f97316', '#84cc16',
]

export default function PeriodCards({ periods, allTopics, selectedPeriod }) {
  const colorMap = Object.fromEntries(allTopics.map((t, i) => [t, PALETTE[i % PALETTE.length]]))
  const visible = selectedPeriod
    ? periods.filter(p => p.label === selectedPeriod)
    : periods

  return (
    <div className="period-cards">
      {visible.map(period => (
        <div key={period.label} className="period-card">
          <h3 className="period-label">{period.label}</h3>
          <div className="topic-list">
            {period.topics.map(topic => (
              <div key={topic.name} className="topic-row">
                <div className="topic-header">
                  <span className="topic-dot" style={{ background: colorMap[topic.name] }} />
                  <span className="topic-name">{topic.name}</span>
                  <span className="topic-pct">{topic.percentage}%</span>
                </div>
                <div className="topic-bar-track">
                  <div
                    className="topic-bar-fill"
                    style={{ width: `${topic.percentage}%`, background: colorMap[topic.name] }}
                  />
                </div>
                <div className="keyword-chips">
                  {topic.keywords.map(kw => (
                    <span key={kw} className="keyword-chip">{kw}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
