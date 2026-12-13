import { useCallback, useEffect, useState } from 'react'
import { getRepoFromTab } from './lib/repo.js'
import { getToken } from './lib/storage.js'
import { analyze } from './lib/analyze.js'
import CheckList from './components/CheckList.jsx'
import SettingsPanel from './components/SettingsPanel.jsx'
import ScoreGauge from './components/ScoreGauge.jsx'
import EmptyState from './components/EmptyState.jsx'
import { calculateScore } from './lib/score.js'
import { formatMarkdownReport } from './lib/report.js'

export default function App() {
  const [repo, setRepo] = useState(undefined) // undefined = loading, null = not a repo page
  const [results, setResults] = useState(null)
  const [truncated, setTruncated] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [issuesOnly, setIssuesOnly] = useState(false)
  const [toast, setToast] = useState(null)

  const run = useCallback(async () => {
    setError(null)
    setResults(null)
    setBusy(true)
    try {
      const r = await getRepoFromTab()
      setRepo(r)
      if (!r) return
      const token = await getToken()
      const out = await analyze(r.owner, r.repo, token)
      setResults(out.results)
      setTruncated(out.truncated)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }, [])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void run()
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [run])

  const count = (s) => (results ? results.filter((r) => r.status === s).length : 0)
  const health = calculateScore(results, truncated)
  const totalIssues = results ? results.filter((r) => r.status !== 'pass').length : 0

  const handleCopy = async () => {
    if (!repo || !results) return
    const md = formatMarkdownReport(repo, results, health)
    await navigator.clipboard.writeText(md)
    setCopied(true)
    setToast({ message: 'Report copied', type: 'success' })
    window.setTimeout(() => {
      setCopied(false)
      setToast(null)
    }, 1800)
  }

  return (
    <div className="app">
      <div className="header">
        <h1>shipcheck</h1>
        <div className="header-right">
          <SettingsPanel
            open={settingsOpen}
            onClose={setSettingsOpen}
            onChange={run}
          />
          {repo && (
            <button onClick={run} disabled={busy} className="recheck-btn">
              {busy ? 'Checking…' : 'Re-check'}
            </button>
          )}
        </div>
      </div>

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status" aria-label={toast.message}>
          {toast.message}
        </div>
      )}

      {error && <p className="error">{error}</p>}
      {!error && repo === undefined && <EmptyState type="loading" />}
      {!error && repo === null && <EmptyState type="notRepo" />}
      {!error && repo && !results && (
        <EmptyState type="loading" message={`Checking ${repo.owner}/${repo.repo}…`} />
      )}

      {results && (
        <>
          <div className="repo-bar">
            <p className="repo-name">{repo.owner}/{repo.repo}</p>
            <button className="copy-btn" onClick={handleCopy} title="Copy markdown report">
              {copied ? 'Copied!' : 'Copy Markdown'}
            </button>
          </div>
          {health && (
            <ScoreGauge
              score={health.score}
              grade={health.grade}
              label={health.label}
              limited={health.limited}
            />
          )}
          <div className="pills">
            <span className="pill pass">{count('pass')} passed</span>
            <span className="pill warn">{count('warn')} warnings</span>
            <span className="pill fail">{count('fail')} failed</span>
          </div>
          {totalIssues > 0 && (
            <button
              className="toggle-issues"
              onClick={() => setIssuesOnly(!issuesOnly)}
              aria-pressed={issuesOnly}
            >
              {issuesOnly ? 'Show all checks' : `Show only issues (${totalIssues})`}
            </button>
          )}
          <CheckList results={results} issuesOnly={issuesOnly} />
          {truncated && (
            <p className="banner-info">Repo is very large, so results may be incomplete.</p>
          )}
        </>
      )}
    </div>
  )
}

