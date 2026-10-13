const TEXT_EXT = /\.(js|jsx|ts|tsx|mjs|cjs|py|json|ya?ml|toml|ini|cfg|sh|go|rb|java|php|properties)$/i
const SKIP_DIRS = /(^|\/)(node_modules|dist|build|\.git|vendor|coverage)\//
const SKIP_FILES = /(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|\.min\.js)$/i

// Lines containing these are env lookups, never hardcoded values
const ENV_LOOKUP = /(process\.env|os\.environ|import\.meta\.env|getenv)/i

// Checked against the MATCHED text only, so a real key on a line that also
// says "example.com" is still caught
const PLACEHOLDER = /(your[_-]|<.+>|example|changeme|x{4,}|placeholder)/i

const PATTERNS = [
  { name: 'private key', re: /-----BEGIN (RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY( BLOCK)?-----/ },
  { name: 'GitHub token', re: /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})/ },
  { name: 'AWS access key', re: /\b(AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{35}/ },
  { name: 'Slack token', re: /\bxox[baprs]-[A-Za-z0-9-]{10,}/ },
  { name: 'Stripe live key', re: /\b[sr]k_live_[0-9a-zA-Z]{20,}/ },
  { name: 'Anthropic API key', re: /\bsk-ant-[A-Za-z0-9_-]{20,}/ },
  { name: 'OpenAI API key', re: /\bsk-(?!ant-)(proj-|svcacct-)?[A-Za-z0-9_-]{32,}/ },
  { name: 'JWT', re: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ },
  {
    name: 'database URL with password',
    re: /\b(postgres(ql)?|mysql|mongodb(\+srv)?|redis|amqp):\/\/[^\s:@/]+:[^\s@/]{3,}@/i,
    skip: /:(pass|password|pwd|secret)@/i,
  },
  {
    name: 'hardcoded password',
    re: /(password|passwd)["']?\s*[:=]\s*["'][^"'\s]{8,}["']/i,
  },
  {
    name: 'hardcoded secret',
    re: /(client[_-]?secret|secret[_-]?key|api[_-]?key|access[_-]?token|auth[_-]?token)["']?\s*[:=]\s*["'][^"'\s]{12,}["']/i,
  },
]

// Shared by scanText and scanPatch. Returns the pattern name or null.
function matchLine(line) {
  if (line.length > 500 || ENV_LOOKUP.test(line)) return null
  for (const p of PATTERNS) {
    const m = p.re.exec(line)
    if (!m) continue
    if (PLACEHOLDER.test(m[0]) || (p.skip && p.skip.test(m[0]))) continue
    return p.name
  }
  return null
}

function score(path) {
  let s = 0
  if (/(config|env|settings|secret|credential|auth)/i.test(path)) s += 3
  if (path.split('/').length <= 2) s += 2
  return s
}

// Pick the most likely files to hold secrets: small text files, max `limit`
export function pickFilesToScan(files, limit = 100) {
  return files
    .filter(
      (f) =>
        f.size <= 100000 &&
        !SKIP_DIRS.test(f.path) &&
        !SKIP_FILES.test(f.path) &&
        (TEXT_EXT.test(f.path) || /(^|\/)\.env/.test(f.path))
    )
    .sort((a, b) => score(b.path) - score(a.path))
    .slice(0, limit)
}

// Returns findings WITHOUT the secret text itself
export function scanText(path, text) {
  const findings = []
  text.split('\n').forEach((line, i) => {
    const name = matchLine(line)
    if (name) findings.push({ path, line: i + 1, name })
  })
  return findings
}

// Scans only the REMOVED lines of a commit's diff for one file.
// Returns findings without the secret text itself.
export function scanPatch(path, sha, patch) {
  if (SKIP_DIRS.test(path) || SKIP_FILES.test(path)) return []

  const findings = []
  for (const line of patch.split('\n')) {
    if (!line.startsWith('-')) continue
    const name = matchLine(line.slice(1))
    if (name) findings.push({ path, sha: sha.slice(0, 7), name })
  }
  return findings
}