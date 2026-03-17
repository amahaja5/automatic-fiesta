import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

const PALETTE = [
  '#6366f1', '#f59e0b', '#10b981', '#ef4444',
  '#3b82f6', '#ec4899', '#8b5cf6', '#14b8a6',
  '#f97316', '#84cc16',
]

function buildChartData(periods, allTopics) {
  const colorMap = Object.fromEntries(allTopics.map((t, i) => [t, PALETTE[i % PALETTE.length]]))
  const data = periods.map(period => {
    const row = { label: period.label }
    period.topics.forEach(t => { row[t.name] = t.percentage })
    return row
  })
  return { data, colorMap }
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map(entry => (
        <p key={entry.name} style={{ color: entry.fill }}>
          {entry.name}: {entry.value}%
        </p>
      ))}
    </div>
  )
}

export default function DriftChart({ periods, allTopics, onSelectPeriod, selectedPeriod }) {
  const { data, colorMap } = buildChartData(periods, allTopics)

  return (
    <div className="chart-container">
      <h2 className="section-title">Interest drift over time</h2>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart
          data={data}
          onClick={e => {
            if (e?.activeLabel) {
              const period = periods.find(p => p.label === e.activeLabel)
              onSelectPeriod(period?.label === selectedPeriod ? null : period?.label)
            }
          }}
          style={{ cursor: 'pointer' }}
        >
          <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 12 }} />
          <YAxis
            tickFormatter={v => `${v}%`}
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            domain={[0, 100]}
          />
          <Tooltip content={<CustomTooltip />} />
          {allTopics.map(topic => (
            <Bar key={topic} dataKey={topic} stackId="a" fill={colorMap[topic]} radius={[0, 0, 0, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={colorMap[topic]}
                  opacity={selectedPeriod && periods[index].label !== selectedPeriod ? 0.35 : 1}
                />
              ))}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
      <p className="chart-hint">Click a bar to see period details</p>
    </div>
  )
}
