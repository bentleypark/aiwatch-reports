// list-incident-candidates.js — authoring aid: archived incident rows whose title says they may not be
// an incident at all (bentleypark/aiwatch#2087).
//
// Every other report check takes `incidentList` as given and verifies that copies of it agree. This
// lists the rows to read against the provider's own record before the report counts them. It decides
// nothing: the author records keep / suppress / already-decided per row.
//
// run: node scripts/list-incident-candidates.js YYYY-MM   (reads the live archive, as generate-report.js does)

// A title that is only a status word or a placeholder carries no incident text of its own.
const PLACEHOLDER_TITLE_RE = /^\s*(test(ing)?|resolved|investigating|identified|monitoring|update[sd]?|completed|incident|issue|untitled)\s*\.?\s*$/i
// A title in which the provider says the post was a mistake or a test.
const RETRACTION_TITLE_RE = /\b(erroneous|false (alarm|positive|alert)|by mistake|mistakenly|please (ignore|disregard)|this is a test|test (post|incident|message|notification))\b/i

/** One row → the reason it is a candidate, or null. */
function candidateReason(title) {
  const t = String(title || '')
  if (PLACEHOLDER_TITLE_RE.test(t)) return 'placeholder title'
  if (RETRACTION_TITLE_RE.test(t)) return 'title retracts the post'
  return null
}

/** A month's `_data` → `[{ service, id, title, durationMin, impact, reason }]`. */
function incidentCandidates(data) {
  const out = []
  for (const [service, s] of Object.entries((data && data.services) || {})) {
    for (const r of s.incidentList || []) {
      const reason = candidateReason(r.title)
      if (reason) out.push({ service, id: r.id, title: r.title, durationMin: r.durationMin, impact: r.impact, reason })
    }
  }
  return out
}

async function main(argv) {
  const month = argv[0]
  if (!/^\d{4}-\d{2}$/.test(month || '')) {
    console.log('usage: node scripts/list-incident-candidates.js YYYY-MM')
    return 0
  }
  const url = `https://aiwatch-worker.p2c2kbf.workers.dev/api/report?month=${month}`
  const res = await fetch(url)
  if (!res.ok) {
    console.log(`[list-incident-candidates] ${url}: HTTP ${res.status}`)
    return 1
  }
  const rows = incidentCandidates(await res.json())
  console.log(`[list-incident-candidates] ${month}: ${rows.length} candidate row(s)`)
  for (const r of rows) {
    console.log(`\n- ${r.service} ${r.id} — "${r.title}" (${r.durationMin ?? '?'}m, ${r.impact ?? 'no impact'}) — ${r.reason}`)
    console.log(`  gh search issues --repo bentleypark/aiwatch "${r.id}"`)
  }
  return 0
}

if (require.main === module) main(process.argv.slice(2)).then(code => { process.exitCode = code })

module.exports = { candidateReason, incidentCandidates }
