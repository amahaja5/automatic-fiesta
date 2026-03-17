import { useState } from 'react'
import SearchBar from './components/SearchBar'
import SummaryPanel from './components/SummaryPanel'
import DriftChart from './components/DriftChart'
import PeriodCards from './components/PeriodCards'
import ErrorBanner from './components/ErrorBanner'
import './App.css'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function App() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const [selectedPeriod, setSelectedPeriod] = useState(null)

  async function handleSearch(username) {
    setLoading(true)
    setError(null)
    setResult(null)
    setSelectedPeriod(null)
    try {
      const res = await fetch(`${API_BASE}/api/drift/${encodeURIComponent(username)}`)
      const json = await res.json()
      if (!res.ok) {
        const msg = json.retryAfter
          ? `X API rate limit hit. Retry in ${json.retryAfter}s.`
          : json.error || 'Something went wrong.'
        setError(msg)
      } else {
        setResult(json)
      }
    } catch {
      setError('Could not reach the server. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Interest Drift</h1>
        <p className="app-subtitle">See how a Twitter account&apos;s topics have shifted over time.</p>
        <SearchBar onSearch={handleSearch} loading={loading} />
      </header>

      <main className="app-main">
        <ErrorBanner error={error} onDismiss={() => setError(null)} />

        {loading && (
          <div className="loading-state">
            <div className="spinner" />
            <p>Fetching tweets and running analysis…</p>
          </div>
        )}

        {result && (
          <>
            <SummaryPanel
              username={result.username}
              tweetCount={result.tweetCount}
              summary={result.summary}
            />
            <DriftChart
              periods={result.periods}
              allTopics={result.allTopics}
              selectedPeriod={selectedPeriod}
              onSelectPeriod={setSelectedPeriod}
            />
            <PeriodCards
              periods={result.periods}
              allTopics={result.allTopics}
              selectedPeriod={selectedPeriod}
            />
          </>
        )}

        {!loading && !result && !error && (
          <div className="empty-state">
            <p>Enter a public Twitter username to see their interest drift.</p>
          </div>
        )}
      </main>
    </div>
  )
}
