import { useState } from 'react'

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const username = value.trim().replace(/^@/, '')
    if (username) onSearch(username)
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <div className="search-input-wrapper">
        <span className="at-sign">@</span>
        <input
          type="text"
          className="search-input"
          placeholder="username"
          value={value}
          onChange={e => setValue(e.target.value)}
          disabled={loading}
          autoFocus
        />
      </div>
      <button className="search-btn" type="submit" disabled={loading || !value.trim()}>
        {loading ? 'Analyzing…' : 'Analyze'}
      </button>
    </form>
  )
}
