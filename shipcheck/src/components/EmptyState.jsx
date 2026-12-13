export default function EmptyState({ type, message }) {
  const illustrations = {
    loading: (
      <svg className="empty-illustration empty-spinner" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="none" stroke="var(--border)" strokeWidth="2" />
        <circle
          cx="20"
          cy="20"
          r="18"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeDasharray="36 36"
          style={{ animation: 'rotate 1.2s linear infinite' }}
        />
      </svg>
    ),
    notRepo: (
      <svg className="empty-illustration" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="4" fill="none" stroke="var(--border)" strokeWidth="1.5" />
        <circle cx="10" cy="10" r="2" fill="var(--muted)" />
        <circle cx="16" cy="10" r="2" fill="var(--muted)" />
        <circle cx="22" cy="10" r="2" fill="var(--muted)" />
        <path d="M6 16h20" stroke="var(--border)" strokeWidth="1.5" />
        <path d="M6 20h10" stroke="var(--border)" strokeWidth="1.5" />
        <path d="M6 24h8" stroke="var(--border)" strokeWidth="1.5" />
      </svg>
    ),
    empty: (
      <svg className="empty-illustration" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 4 L4 16 L16 28 L28 16 Z" fill="none" stroke="var(--border)" strokeWidth="1.5" />
        <path d="M16 8 L16 24" stroke="var(--border)" strokeWidth="1.5" />
        <path d="M8 16 L24 16" stroke="var(--border)" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="3" fill="var(--accent)" />
      </svg>
    ),
  };

  const configs = {
    loading: {
      title: 'Checking repository…',
      body: 'Hang tight while ship-check scans the repo.',
    },
    notRepo: {
      title: 'Not on a GitHub repo page',
      body: 'Open a GitHub repository page, then click Re-check.',
    },
    empty: {
      title: 'No results yet',
      body: 'Run a check to see your ship-readiness score.',
    },
  };

  const c = configs[type] || configs.empty;

  return (
    <div className="empty-state">
      <div className="empty-body">{illustrations[type] || illustrations.empty}</div>
      <p className="empty-title">{c.title}</p>
      {message ? <p className="empty-body-text">{message}</p> : <p className="empty-body-text">{c.body}</p>}
    </div>
  );
}
