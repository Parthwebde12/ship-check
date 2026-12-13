const ICONS = {
  pass: (
    <svg className="icon icon-pass" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M6 2l4 4 2-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  warn: (
    <svg className="icon icon-warn" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M8 8v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 12h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  fail: (
    <svg className="icon icon-fail" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M6 6l4 4M10 6l-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
};

const CATEGORIES = [
  {
    id: 'files',
    label: 'Repository files',
    ids: ['license', 'readme', 'gitignore', 'env-example', 'committed-env', 'node-modules'],
  },
  {
    id: 'config',
    label: 'Configuration & secrets',
    ids: ['gi-env', 'gi-nm', 'readme-run', 'secrets'],
  },
  {
    id: 'history',
    label: 'Git history',
    ids: ['history'],
  },
];

export default function CheckList({ results, issuesOnly }) {
  const byId = new Map(results.map((r) => [r.id, r]));

  const groups = CATEGORIES.map((cat) => {
    const items = cat.ids.map((id) => byId.get(id)).filter(Boolean);
    const issues = items.filter((i) => i.status !== 'pass').length;
    return { ...cat, items, issues };
  });

  return (
    <>
      <ul className={`checks ${issuesOnly ? 'checks-issues' : ''}`}>
        {groups
          .filter((g) => !issuesOnly || g.issues > 0)
          .map((cat) => (
            <section key={cat.id} className="check-category">
              <div className="category-header">
                <h3 className="category-title">{cat.label}</h3>
                <span className="category-count">
                  {cat.items.filter((i) => i.status === 'pass').length} / {cat.items.length}
                </span>
              </div>
              <ul className="checks-list">
                {cat.items.map((r) => {
                  const Icon = ICONS[r.status];
                  return (
                    <li key={r.id} className={`check-item ${r.status}`}>
                      <span className="check-icon">{Icon}</span>
                      <div>
                        <strong>{r.label}</strong>
                        <small>{r.detail}</small>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
      </ul>
    </>
  );
}
