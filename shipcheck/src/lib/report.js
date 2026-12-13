const STATUS_ICON = {
  pass: '✅',
  warn: '⚠️',
  fail: '❌',
}

export function formatMarkdownReport(repo, results, health) {
  const lines = [`## shipcheck: \`${repo.owner}/${repo.repo}\``]

  if (health) {
    const suffix = health.limited ? ' _(partial scan)_' : ''
    lines.push(
      `**Score:** ${health.score}/100 · **Grade ${health.grade}** (${health.label})${suffix}`
    )
  }

  lines.push('')
  for (const r of results) {
    const icon = STATUS_ICON[r.status] ?? '•'
    lines.push(`- ${icon} **${r.label}**: ${r.detail}`)
  }

  return lines.join('\n')
}
