#!/usr/bin/env node
// generate-report.js — Generate a draft monthly report from the AIWatch permanent archive.
//
// Usage: node scripts/generate-report.js 2026-04
//
// Data sources (archive-only — no live fallback, per #264 data-integrity policy):
//   /api/report?month=YYYY-MM  — monthly archive (services: score, uptime, incidents, latency)
//   /api/v1/status             — current service metadata (id → display name) ONLY for labels
//
// Schema coupling with the Worker archive (MonthlyServiceData in worker/src/monthly-archive.ts):
//   Used fields: uptime, score, grade, incidents, avgResolutionMin, avgLatencyMs — all present
//     in the current archive schema, so these populate on every run.
//   Optional fields: totalDowntimeMin, longestIncidentMin — NOT yet in the archive. When the
//     companion Worker PR lands, these populate the Incident Summary "Downtime" and "Longest"
//     columns; until then those cells render "—". The script is intentionally forward-compatible:
//     no bump required here once the Worker schema extends.
//
// Archive is written by the Worker cron at 12:00 UTC on the 1st of the following month (retry 13:00 UTC).
// The script exits 3 if the archive is not yet ready; fallback to live data is NOT allowed
// because mixing current + historical values would silently corrupt the published report.
//
// Output: {YYYY-MM}/index.md with `published: false`. Human reviewer edits the narrative
// sections (Summary, Recommendations, Key Insight, Notable Incidents, Observations), toggles
// `published: true`, and merges the PR.

const fs = require('fs')
const path = require('path')
const summary = require('./generate-summary')
const charts = require('./generate-charts')  // trend core (aiwatch-reports#41)

// Mover-exclusion predicates now live in generate-charts.js (single source of truth) so the
// Notable Movers TABLE (here) and the trend CHART (charts.js CLI) exclude the SAME services
// (aiwatch-reports#67). Imported here; re-exported below so existing report.test.js callers work.
const { isScoreWithheld, isStaleSource, isRecentlyAdded } = charts

const API_BASE = process.env.AIWATCH_API_BASE || 'https://aiwatch-worker.p2c2kbf.workers.dev'
const TEMPLATE_PATH = path.join(__dirname, '..', '_templates', 'monthly-report.md')
const OUT_DIR_ROOT = path.join(__dirname, '..')

// LEGACY guard, for archives written before aiwatch#586 added the per-service `officialUptime`
// field. Those archives carry only the daily-counter `uptime`, so `officialUptimeFor` would let a
// measured figure pose as an official one; these ids opt out. (#29 — `bedrock` was missing here, so
// it leaked a stray "100.00%" row.)
//
// It is NOT the uptime-source taxonomy any more (aiwatch#951). A hand-maintained list drifted in
// both directions: Mistral and Perplexity publish records AIWatch can read, yet were labelled
// "Estimate" and dropped from the table, while services that genuinely had no readable records were
// labelled "Official · 100.00%" beside a Score rescaled without any uptime. (aiwatch#1006 later made
// AIWatch compute uptime from the raw records of six status-page platforms — Atlassian, incident.io,
// Instatus, Better Stack, Flashduty, OnlineOrNot — so Stability AI and OpenRouter, once "no uptime",
// now carry a real computed figure.)
// Modern archives answer the question directly — `officialUptime` is non-null exactly when the Score
// consumed one — so the label and the table now read the data. "Estimate" is gone as a concept:
// aiwatch#713 removed the invented uptime it named.
const NO_PUBLIC_UPTIME = new Set([
  'bedrock', 'azureopenai', 'deepgram', 'gemini', 'mistral', 'perplexity', 'xai',
])

// Services with no uptime SOURCE at all — incident feeds only (the same pair aiwatch#263 excludes
// from its Is-X-Down pages). They can never contribute an Official Uptime row, whatever the archive
// says, so this survives a pre-aiwatch#951 archive that still carries their synthetic 100 (#29's
// stray "100.00%" row). Deliberately narrow: it must NOT grow back into the drifted taxonomy above.
const NEVER_PUBLISHES_UPTIME = new Set(['bedrock', 'azureopenai'])

// (isScoreWithheld / isStaleSource / isRecentlyAdded live in generate-charts.js as the
// mover-exclusion single source of truth — aiwatch-reports#67; imported above.)

// TWO scoring changes land on the 2026-06 boundary, so a trend window whose earliest month is before
// it splices both (#69):
//   1. aiwatch#713 stopped inventing a ~99.5% uptime for services with no official uptime. Affects
//      only those services (e.g. Deepgram).
//   2. aiwatch#993 switched the archived Score from a build-day rolling-30d SNAPSHOT (`score`) to a
//      month-WINDOW computation (`monthlyScore`) — see resolveMonthlyScore in generate-charts.js.
//      Changes the BASIS for every service; how far the two figures diverge varies per service.
// The cross-boundary gap itself is unmeasurable — pre-2026-06 archives carry no `monthlyScore` and
// cannot be back-filled — so the caveat sizes it from the 2026-06 archive, the one month carrying
// BOTH values. That is a proxy, not a measurement of the spliced delta. MTTR / total-downtime come
// from the incident feed and did not change at this cutover (they did at aiwatch#1505 — see
// crossesDowntimeRuleChange in generate-charts.js).
const SCORE_METHOD_CUTOVER_MONTH = '2026-06'
function crossesScoreMethodCutover(firstMonth) {
  return typeof firstMonth === 'string' && firstMonth < SCORE_METHOD_CUTOVER_MONTH
}

// ── CLI parsing ──────────────────────────────────────────────────────
function parseCliMonth(argv) {
  const m = argv[2]
  if (!m || !/^\d{4}-\d{2}$/.test(m)) {
    console.error('Usage: node scripts/generate-report.js YYYY-MM')
    console.error('Example: node scripts/generate-report.js 2026-04')
    process.exit(2)
  }
  return m
}

// ── Data fetching ────────────────────────────────────────────────────
async function fetchJson(url, timeoutMs = 15_000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal })
    return { status: res.status, body: res.ok ? await res.json() : null }
  } finally {
    clearTimeout(timer)
  }
}

async function fetchArchive(month) {
  const url = `${API_BASE}/api/report?month=${month}`
  const { status, body } = await fetchJson(url)
  if (status === 404) {
    console.error(`[generate-report] Archive not ready for ${month}.`)
    console.error('Monthly archive cron runs on the 1st of the following month at 12:00 UTC (retry 13:00 UTC).')
    console.error('Re-run after that time. No live-data fallback is provided by design — mixing')
    console.error('current + historical data would silently corrupt the report.')
    process.exit(3)
  }
  if (status !== 200 || !body || !body.services) {
    console.error(`[generate-report] Archive fetch failed: HTTP ${status}`)
    process.exit(4)
  }
  return body
}

async function fetchServiceMeta() {
  const { status, body } = await fetchJson(`${API_BASE}/api/v1/status`)
  if (status !== 200 || !body || !Array.isArray(body.services)) {
    console.error(`[generate-report] Service metadata fetch failed: HTTP ${status}`)
    process.exit(5)
  }
  return projectServiceMeta(body.services)
}

const { projectServiceMeta } = charts

// ── Formatting helpers ───────────────────────────────────────────────
function fmtPercent(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—'
  return `${Number(n).toFixed(2)}%`
}

function fmtMs(ms) {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return '—'
  return `${Math.round(ms)}ms`
}

function fmtDurationMin(mins) {
  if (mins === null || mins === undefined || mins <= 0) return '—'
  const h = Math.floor(mins / 60)
  const m = Math.round(mins % 60)
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

function serviceName(id, meta) {
  return meta[id]?.name || id
}

// aiwatch-reports#98 — the reader-facing category breakdown beside `[SERVICE_COUNT]` on the
// "Services monitored" line. It must SUM to that count, so both are counted over the ARCHIVE's
// service set, never the live roster: `meta` comes from the CURRENT /api/v1/status (44 services
// today) while a 2026-06 report covers the 41 that month archived.
//
// The bucket per service is the FINE `group` field (aiwatch#1068). A new service in an EXISTING
// bucket is safe — aiwatch's own sync test pins `group` membership to the frontend
// SERVICE_CATEGORIES. A brand-new CATEGORY is NOT covered: aiwatch can add one with its CI green,
// and the unknown value arrives here as "other". That is what `findUngroupedServices` warns about.
//
// Keys are in canonical SERVICE_CATEGORIES order, used to break count ties so the line is
// deterministic (a Map's insertion order would otherwise leak the archive's id order into it).
// Values are `[singular, plural]` — a 1-member bucket is real, not hypothetical (`image` is exactly
// 1 in the 2026-03/-04/-05 archives), and "1 coding agents" would ship in published copy. Mass nouns
// repeat the same form. Both forms are REQUIRED: a bare string is still indexable, so writing one
// silently renders a single character. `group-labels have both a singular and a plural` pins it.
const GROUP_LABELS = {
  llm: ['LLM API', 'LLM APIs'],
  agents: ['coding agent', 'coding agents'],
  voice: ['voice & transcription', 'voice & transcription'],
  inference: ['inference & infra', 'inference & infra'],
  search: ['search', 'search'],
  observability: ['observability', 'observability'],
  video: ['video', 'video'],
  image: ['image', 'image'],
  builders: ['app builder', 'app builders'],
  apps: ['AI app', 'AI apps'],
}
const OTHER_LABEL = ['other', 'other']
// `Object.hasOwn`, not a truthiness lookup: a plain object inherits Object.prototype, so a group named
// `constructor`/`toString` would resolve to an inherited function — defeating the "other" fallback AND
// the ungrouped warning at once, and rendering `undefined` into published copy. The one input class
// that would otherwise escape both safety nets.
const isKnownGroup = g => g != null && Object.hasOwn(GROUP_LABELS, g)
const labelFor = (g, n) => (isKnownGroup(g) ? GROUP_LABELS[g] : OTHER_LABEL)[n === 1 ? 0 : 1]
const GROUP_ORDER = Object.keys(GROUP_LABELS)
// `other` is not a canonical bucket — rank it last so it always trails the real ones on a count tie.
const groupRank = g => (GROUP_ORDER.indexOf(g) === -1 ? Infinity : GROUP_ORDER.indexOf(g))

// Archive services whose live `meta` entry carries no group we recognise — a service RETIRED since
// the archived month (absent from the live roster entirely), or a new `group` value the worker
// started emitting before this list learned it. Either way it must be REPORTED rather than dropped:
// dropping would silently break the sums-to-the-count property, which is the manual-literal drift
// #98 exists to end.
function findUngroupedServices(services, meta) {
  return services.filter(s => !isKnownGroup(meta[s.id]?.group)).map(s => s.id)
}

// Two different faults, so two different messages — listing 33 ids when the real cause is "meta
// carried no groups at all" buries the diagnosis in noise.
function emitBreakdownWarnings(ids, total, env = process.env) {
  if (ids.length === 0) return 0
  const m = ids.length === total
    ? `NO service carried a recognised category \`group\`, so the Services-monitored breakdown reads ` +
      `"${total} other". /api/v1/status is reachable (the run would have exited otherwise), so either ` +
      'the worker stopped emitting `group` (aiwatch#1068) or its values no longer match this report\'s ' +
      'buckets (aiwatch-reports#98)'
    : `${ids.length} of ${total} services have no recognised category group (${ids.slice(0, 5).join(', ')}` +
      `${ids.length > 5 ? `, +${ids.length - 5} more` : ''}) — counted as "other" so the breakdown still ` +
      'sums to the service count. Either they were retired from /api/v1/status since this month was ' +
      'archived, or the worker emits a `group` this report does not map yet (aiwatch-reports#98)'
  if (env.GITHUB_ACTIONS) console.log(`::warning::${m}`)
  else console.warn(`[generate-report] WARNING: ${m}`)
  return ids.length
}

// "15 LLM APIs, 6 coding agents, 6 inference & infra, 4 AI apps, …" — count-descending, ties broken by
// canonical order. An empty archive yields '' — substituted as-is, leaving no placeholder behind.
function buildServiceBreakdown(services, meta) {
  const counts = new Map()
  for (const s of services) {
    const g = isKnownGroup(meta[s.id]?.group) ? meta[s.id].group : 'other'
    counts.set(g, (counts.get(g) || 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || groupRank(a[0]) - groupRank(b[0]))
    .map(([g, n]) => `${n} ${labelFor(g, n)}`)
    .join(', ')
}

// aiwatch-reports#74 — Kramdown's `generate_id`, reimplemented: delete every character outside
// [A-Za-z0-9 -], turn spaces into hyphens, downcase. Leading digits are KEPT ("3-Month Trend" →
// `3-month-trend`). The consequence people trip on: an em-dash is *deleted*, not replaced, so the
// spaces around it survive and collapse into a DOUBLE hyphen — `AIWatch Score — June 2026 …`
// becomes `#aiwatch-score--june-2026-…`. Same for `&`. Verified against all 22 heading ids Jekyll
// emitted for the June 2026 report.
function kramdownAnchor(heading) {
  return [...heading]
    .filter(c => /[A-Za-z0-9 -]/.test(c))
    .join('')
    .replace(/ /g, '-')
    .toLowerCase()
}

/** Anchor of the first heading in `md` matching `re` (capture group 1 = the heading text).
 *  Derived from the text that actually shipped, so it cannot drift from the heading. */
function anchorForHeading(md, re) {
  const m = md.match(re)
  if (!m) throw new Error(`anchorForHeading: no heading matched ${re}`)
  return kramdownAnchor(m[1])
}

// ── Ranking helpers ──────────────────────────────────────────────────
// Competition ranking: 100, 100, 99 → "1=", "1=", "3"
function competitionRank(items, valueFn) {
  const sorted = [...items].sort((a, b) => valueFn(b) - valueFn(a))
  const ranks = []
  let lastValue = Infinity
  let lastRank = 0
  sorted.forEach((item, idx) => {
    const v = valueFn(item)
    if (v < lastValue) {
      lastRank = idx + 1
      lastValue = v
    }
    ranks.push({ item, rank: lastRank })
  })
  // Mark ties: if two entries share a rank, annotate with "="
  const rankCount = ranks.reduce((acc, r) => {
    acc[r.rank] = (acc[r.rank] || 0) + 1
    return acc
  }, {})
  return ranks.map(r => ({
    ...r,
    rankLabel: rankCount[r.rank] > 1 ? `${r.rank}=` : `${r.rank}`,
  }))
}

function avgOverDivisor(data) {
  const { incidents, countedIncidents, avgResolutionMin } = data
  const avg = fmtDurationMin(avgResolutionMin)
  if (avg === '—' || typeof countedIncidents !== 'number' || countedIncidents === incidents) return avg
  return `${avg} over ${countedIncidents}`
}

// ── "Why" text generation for Score Ranking ──────────────────────────
// Formulaic — intentional. Human editors refine as needed.
function zeroIncidentWhy(svc, id) {
  // aiwatch#951 — cite the OFFICIAL figure, never the daily-counter `uptime`. A service that
  // publishes no official uptime has no comparable % to quote, and quoting the measured one made
  // "Zero incidents, 100.00% uptime" sit next to a Score rescaled as if no uptime existed
  // (OpenRouter 80, Stability AI 76 — impossible under the formula, whose floor is 80 with uptime).
  const official = officialUptimeFor(svc, id)
  if (typeof official === 'number') {
    return `Zero incidents, ${official.toFixed(2)}% uptime`
  } else if (scoreTier(svc) !== 'medium' && publishesNoOfficialUptime(svc, id)) {
    // "They publish none" — a statement about the provider.
    return 'Zero incidents (no published uptime)'
  } else {
    // "We have no figure" — a statement about our data: a legacy archive, missing counters, or a
    // figure we withheld because it contradicted the Score. Different claim; don't put words in
    // the provider's mouth.
    return 'Zero incidents'
  }
}

function buildWhy(svc, id) {
  const { incidents, avgResolutionMin } = svc.data
  const pieces = []
  if (incidents === 0) {
    const base = zeroIncidentWhy(svc, id)
    const lost = svc.data.score < 100 && svc.data.monthlyScoreBreakdown ? formatPointsLost(svc.data.monthlyScoreBreakdown) : null
    return lost ? `${base} — lost ${lost}` : base
  }
  if (incidents === 1) {
    pieces.push('1 incident')
    if (avgResolutionMin) pieces.push(fmtDurationMin(avgResolutionMin))
  } else if (avgResolutionMin !== null && avgResolutionMin < 30) {
    pieces.push(`${incidents} incidents`)
    pieces.push(`fast recovery (avg ${avgOverDivisor(svc.data)})`)
  } else {
    pieces.push(`${incidents} incidents`)
    if (avgResolutionMin) pieces.push(`avg ${avgOverDivisor(svc.data)}`)
  }
  return pieces.join(', ')
}

// aiwatch#1779 — where a zero-incident row's Score lost points, in Score points, from
// `monthlyScoreBreakdown`. The worker sums the components present, rescales that sum to 100 by their
// combined maximum and applies the short-probe penalty, so each component's shortfall is scaled the
// same way; the losses then add up to 100 minus the Score, to rounding. null when nothing was lost.
const SCORE_COMPONENTS = [
  ['uptime', 'Uptime', 40],
  ['incidents', 'Incidents', 25],
  ['recovery', 'Recovery', 15],
  ['responsiveness', 'Responsiveness (latency)', 20],
]
const SHORT_PROBE_FACTOR = 0.95

function fmtLostPoints(points) {
  const rounded = Math.round(points)
  return rounded === 0 ? '<1 point' : `${rounded} point${rounded === 1 ? '' : 's'}`
}

function formatPointsLost(breakdown) {
  const present = SCORE_COMPONENTS.filter(([key]) => typeof breakdown[key] === 'number')
  const outOf = present.reduce((sum, [, , max]) => sum + max, 0)
  const factor = breakdown.responsivenessStatus === 'insufficient' ? SHORT_PROBE_FACTOR : 1
  const lost = present.filter(([key, , max]) => breakdown[key] < max)
    .map(([key, label, max]) => `${fmtLostPoints((max - breakdown[key]) * (100 / outOf) * factor)} on ${label}`)
  if (factor < 1) lost.push(`${fmtLostPoints(100 * (1 - factor))} for a short probe history`)
  return lost.length > 0 ? lost.join(', ') : null
}

// Grade → capitalized label
function gradeLabel(grade) {
  if (!grade) return '—'
  return grade.charAt(0).toUpperCase() + grade.slice(1)
}

// Confidence heuristic — High when uptime AND incident data are both present, Medium otherwise.
// NOTE: no longer shown in the Score table (#29 replaced that column with Uptime Source), but
// still used by the auto-draft analyzer (generate-summary) to pick high-confidence candidates
// for the Summary narrative (`r.Confidence === 'High'`). Kept for archiveToAnalysisRows.
function confidence(svc) {
  if (svc.data.uptime !== null && svc.data.incidents !== null) return 'High'
  return 'Medium'
}

// Uptime Source label for the Score table. #29 replaced the prior "Confidence" column here — it
// marked estimate-uptime services as "High" and hid that their score rested on an assumed uptime.
// aiwatch#951 takes the next step: the label is derived from the data, not a hand-maintained list
// that had drifted in both directions. "Official" = the archive carries a status-page figure, which
// is exactly when the Score consumed it; otherwise "No official uptime", mirroring the dashboard's
// `noOfficialUptime` wording. The old "Estimate" value is gone with the estimate itself (aiwatch#713).
// There is deliberately NO third label. A "Partial (Nd)" label used to be hand-typed for a
// mid-month addition, but reports#45 EXCLUDES such a service from the ranking outright, so the
// label named a row that can no longer exist — and its one real use read "Partial (9-day)",
// not the "(Nd)" the legend taught. Removed from the template with the rest of the drifted prose.
// aiwatch#1006 — three states, read from the DATA:
//   'Official' — AIWatch computed the 30-day figure from the incident/outage records the provider
//                publishes on its own status page.
//   'Platform' — a DIFFERENT computation: the records come from the status-page platform's own
//                monitors (Better Stack) rather than the provider declaring an incident. Neither the
//                window nor the weighting matches 'Official' (#1110) — Platform weights each day's downtime
//                by that day's status (aiwatch#1580), and each RESOURCE is measured
//                over its own monitored-day count before resources are averaged as equals — so one
//                service's figure can blend a 7-day monitor with 30-day ones, not a fixed 30-day window
//                per service. Never describe this as
//                "the same computation" or "the same window/weights" as Official.
//   'No uptime' — no uptime figure resolved for this row. Usually this means the provider's status
//                page publishes no uptime records at all (the narrower, provider-specific claim is
//                `publishesNoOfficialUptime` below — use THAT function, not this label, when the
//                distinction matters); occasionally it means AIWatch withheld a figure it did compute
//                (low confidence, legacy suppression, or an inconsistency check) even though the
//                provider does publish one. Either way the page may still publish INCIDENT records
//                (the Notable Movers MTTR/downtime figures use those — see toMonthEntry in
//                generate-charts.js); the Score omits the uptime component and rescales (aiwatch#713).
// `uptimeSource` is archived from aiwatch#1006 onward. An older archive has the figure but not the
// provenance, so it falls back to 'Official' — which is what those archives meant, since 'platform_avg'
// figures were the BetterStack averages the pre-#1006 code also labelled official.
function uptimeSourceLabel(svc, id = svc?.id) {
  const official = officialUptimeFor(svc, id)
  if (official === null || official === undefined) return 'No uptime'
  return svc?.data?.uptimeSource === 'platform_avg' ? 'Platform' : 'Official'
}

// Ranking-exclusion note (#29). Withheld services (isScoreWithheld) publish no official uptime and have no
// latency probe, so the worker withholds their Score entirely; they're dropped from the ranking and
// called out above the table. Returns '' when none are excluded (the marker then collapses).
// Joins display names with " and " for two, commas otherwise.
function joinNames(svcs, meta) {
  const names = svcs.map(s => serviceName(s.id, meta))
  return names.length === 2 ? names.join(' and ') : names.join(', ')
}

/**
 * aiwatch-reports#106 / aiwatch#1186 — which ranking sequence a service belongs to.
 *
 * 'medium' means the Score was computed with NO uptime component: aiwatch#713's rescale divides
 * Incidents+Recovery+Responsiveness by 60 instead of 100, which is algebraically the same as keeping
 * uptime in a /100 sum at the fixed ratio 40/60 of the other three — an imputed uptime figure, not
 * the absence of one. So a 'medium' number and a 'high' number are not on one scale despite sharing
 * the 0-100 range, and ranking them in one sequence compares incomparable figures. Two sequences,
 * never merged. Not a claim about the DIRECTION of the error: the imputed component sits at the other
 * three's achievement ratio, so the rescale scores a service LOWER when uptime is its strongest
 * component (the common case on real data) and higher when uptime is its weakest. Incomparable either
 * way — which is the point, and all the split needs.
 *
 * Keyed on `printedScoreConfidence` — the tier must describe the number in the row, and the row shows
 * the monthly Score.
 *
 * A legacy archive (≤2026-05) carries neither confidence field, so every service reads 'high' and the
 * report renders the single table it always did. Deliberate: nothing in those archives records which
 * services were rescaled, and filing a row under "no official uptime" is a claim, not a default.
 * This is also why the tier is not read off the Uptime Source column — that column is 'No uptime'
 * for any row whose figure we withhold, which is not the same question.
 */
function scoreTier(s) {
  return printedScoreConfidence(s) === 'medium' ? 'medium' : 'high'
}

function buildRankingNote(services, meta, period) {
  // Partition ALL services, never a `score !== null` prefilter. Every excluded group can carry a
  // null score — withheld ones by aiwatch#713, and a frozen-feed service because it has no uptime
  // and (in its month) no probe. Filtering on score first made each group's own members invisible
  // to the clause that exists to explain them: the June 2026 archive silently dropped bedrock,
  // azureopenai AND Character.AI from both the ranking and the note, printing "30 of 38" for 41
  // services.
  const withheld = services.filter(isScoreWithheld)
  // STALE_SOURCE that isn't already withheld (avoid double-listing) — #591.
  const stale = services.filter(s => !isScoreWithheld(s) && isStaleSource(s))
  const rest = services.filter(s => !isScoreWithheld(s) && !isStaleSource(s))
  // reports#45 — recently-added (partial-month) services.
  const recent = rest.filter(s => isRecentlyAdded(s, period))
  const rankedSvcs = rest.filter(s => !isRecentlyAdded(s, period) && s.data.score !== null)
  // Warn BEFORE the early return: a service with no Score and no exclusion reason is exactly the
  // silent drop this function exists to prevent, and it can be the ONLY anomaly — in which case the
  // "nothing excluded" return below would swallow the warning too.
  const unexplained = rest.filter(s => !isRecentlyAdded(s, period) && s.data.score === null)
  if (unexplained.length) {
    console.warn(`::warning::buildRankingNote: ${unexplained.map(s => s.id).join(', ')} have no Score and no exclusion reason — omitted from the ranking without explanation`)
  }
  if (withheld.length === 0 && stale.length === 0 && recent.length === 0) return ''
  const ranked = rankedSvcs.length
  const considered = ranked + withheld.length + stale.length + recent.length
  const clauses = []
  if (withheld.length) {
    const verb = withheld.length === 1 ? 'is' : 'are'
    // Two claims removed here. "Industry-average assumption" — aiwatch#713 deleted the invented
    // uptime. "No reliable incident feed" — false: bedrock reads the AWS Health public events JSON
    // (aiwatch#677) and azureopenai an Azure RSS feed; both are archived. What they lack is an
    // official uptime AND a probe, so `score.ts` can measure 2 of 4 components and withholds the
    // Score at `confidence: 'low'` rather than over-state one.
    // Phrased without a subject pronoun: an earlier draft read "it publishes an official uptime
    // metric and has a direct latency probe" in the singular — the negation vanished with the plural.
    clauses.push(`**${joinNames(withheld, meta)} ${verb} excluded from this ranking** — no official uptime metric and no direct latency probe, so AIWatch can measure only two of the Score's four components and withholds a Score rather than rank on insufficient signal. Incidents are still tracked (see [Incident Summary](#incident-summary))`)
  }
  if (stale.length) {
    const verb = stale.length === 1 ? 'is' : 'are'
    const poss = stale.length === 1 ? 'its' : 'their'
    // Cause-free, for the same reason as buildStaleSourceCaveat: the flag says the feed is frozen,
    // not why. DeepSeek's page was bot-walled (aiwatch#507); Character.AI's was deactivated (#689/#800).
    // One clause, one pointer. The full explanation is the canonical "Stale source" caveat under
    // Incident Summary; restating it here made a reader meet the same paragraph three times.
    const feed = stale.length === 1 ? 'incident feed is' : 'incident feeds are'
    clauses.push(`**${joinNames(stale, meta)} ${verb} excluded from this ranking** — ${poss} ${feed} frozen, so the Score would rest on a partial month (see "Stale source" under [Incident Summary](#incident-summary))`)
  }
  if (recent.length) {
    const verb = recent.length === 1 ? 'is' : 'are'
    const poss = recent.length === 1 ? 'it was' : 'they were'
    clauses.push(`**${joinNames(recent, meta)} ${verb} excluded from this ranking** — ${poss} added to AIWatch mid-month, so the partial-month Score rests on insufficient coverage; ${recent.length === 1 ? 'it rejoins' : 'they rejoin'} once a full month of data accrues`)
  }
  // aiwatch-reports#106 — say where those ranked services ended up. The note sits directly above the
  // FIRST table, so on a split month "30 of 41 services ranked" stands over 23 rows and a reader who
  // counts gets a different number than the one they just read.
  // Counted over `rankedSvcs`, the same population the tables are built from — counting over all
  // `services` would credit the second table with services the ranking excluded entirely. Both tiers
  // must be non-empty: buildScoreTable renders a single table otherwise, and there is no "below" and
  // "under it" to describe.
  const medium = rankedSvcs.filter(s => scoreTier(s) === 'medium').length
  const split = medium > 0 && medium < ranked
    ? ` — ${ranked - medium} in the table below, ${medium} with no official uptime ranked separately under it`
    : ''
  return `*${ranked} of ${considered} services ranked${split}. ${clauses.join('. ')}.*`
}

// ── Table builders ───────────────────────────────────────────────────
const SCORE_TABLE_HEAD = [
  '| Rank | Service | Score | Grade | Uptime Source | Why |',
  '|---|---|---|---|---|---|',
]

// aiwatch-reports#106 — the medium tier drops the Uptime Source column, because there the cell is a
// constant: reaching that tier means the printed Score's confidence is 'medium', and `officialUptimeFor`
// refuses to resolve a figure at any confidence but 'high' — so every row reads "No uptime". That is
// an invariant of THIS repo's own code, not a bet on what the worker writes into the archive; the
// test named for it pins both halves. Saying it a third time, under a heading and a caption that both
// already say it, is not disclosure. The column stays in the main table, where it is NOT constant: a
// legacy month ranks its no-uptime services there, and `findUptimeInconsistencies` reports the modern
// case of a monthly-high service whose figure did not survive.
const MEDIUM_TABLE_HEAD = [
  '| Rank | Service | Score | Grade | Why |',
  '|---|---|---|---|---|',
]

// aiwatch-reports#106 — the disclosure that labels the second rank sequence. Adapted from the
// dashboard's `ranking.mediumTable` / `ranking.mediumReason` (aiwatch src/locales/en.js) so a reader
// who meets the split on both surfaces reads the same explanation. Deliberately says nothing about
// "the table above": it has to be true wherever it is printed, and a month with no main table is the
// one where it is the ONLY thing left saying these Scores were rescaled.
const MEDIUM_TIER_CAPTION = [
  '**No Official Uptime**',
  '',
  '*Scored on Incidents + Recovery + Responsiveness only — no official uptime metric, so these Scores are not on the same scale as a Score built from a measured uptime. Ranked separately rather than merged into one shared rank.*',
].join('\n')

function buildScoreTable(services, meta, period) {
  // Drop withheld services (isScoreWithheld — no uptime metric + no probe), STALE_SOURCE services
  // (#591 — frozen feed inflates the Score from an empty window), and recently-added services
  // (reports#45 — partial-month coverage would rank off insufficient data) from the ranking; all are
  // surfaced in the ranking-exclusion note + the Incident Summary ("No incident feed" / "Stale source").
  const withScore = services.filter(s => s.data.score !== null && !isScoreWithheld(s) && !isStaleSource(s) && !isRecentlyAdded(s, period))
  // aiwatch-reports#106 — rank each confidence tier on its OWN sequence (see scoreTier). The two
  // tables carry different columns (see MEDIUM_TABLE_HEAD); every consumer reads them back through
  // parseTableGroups, which maps each table against its OWN header row, and no consumer reads a
  // medium row's Uptime Source VALUE. The column's absence is load-bearing rather than cosmetic:
  // `scoreTiersFromReport` uses it to tell the two tables apart.
  const rowsFor = (tier, cells) => competitionRank(withScore.filter(s => scoreTier(s) === tier), s => s.data.score)
    .map(r => `| ${cells(r.item, r.rankLabel).join(' | ')} |`)
  const highRows = rowsFor('high', (s, rank) =>
    [rank, serviceName(s.id, meta), s.data.score, gradeLabel(s.data.grade), uptimeSourceLabel(s, s.id), buildWhy(s, s.id)])
  const mediumRows = rowsFor('medium', (s, rank) =>
    [rank, serviceName(s.id, meta), s.data.score, gradeLabel(s.data.grade), buildWhy(s, s.id)])
  const table = (head, rows) => [...head, ...rows].join('\n')
  // One rule, no special cases: an empty tier contributes nothing, and the caption always travels
  // with the medium table. Earlier revisions branched on which tier was empty and dropped the caption
  // with the main table — which deleted the only sentence saying those Scores were rescaled, in the
  // one month where it was the only one left.
  if (mediumRows.length === 0) return table(SCORE_TABLE_HEAD, highRows)
  return [
    ...(highRows.length > 0 ? [table(SCORE_TABLE_HEAD, highRows), ''] : []),
    MEDIUM_TIER_CAPTION,
    '',
    table(MEDIUM_TABLE_HEAD, mediumRows),
  ].join('\n')
}

// aiwatch#507 — caveat line for services whose status feed is frozen. Pure + exported so the
// singular/plural agreement is unit-testable without mutating the maintained set. '' for empty input.
//
// It used to name a CAUSE — "a status page that migrated to a platform AIWatch can't reach
// server-side" — which is the DeepSeek case (bot-walled Flashduty, aiwatch#507) and false for the
// other one: Character.AI's Statuspage was 401-DEACTIVATED (aiwatch#689/#800). The flag says the feed
// is frozen; it does not say why. State the observable fact and stop.
//
// It also claimed "the incident count, uptime, and Score reflect only data up to that cutoff". Whether
// a Score exists at all is not this function's to assert: the worker withholds it (null) only at
// `scoreConfidence: 'low'`, so a stale service that still carries a probe keeps a real number. What IS
// unconditionally true is that `buildScoreTable` drops every stale service from the ranking. Say that,
// and say nothing about the Score's existence — asserting a number that may not be there is the
// mirror-image of the error being fixed.
function buildStaleSourceCaveat(names) {
  if (!names.length) return ''
  const n = names.length
  const one = n === 1
  // Only the INCIDENT COUNT is truncated. AIWatch keeps polling status, so its measured uptime still
  // covers the whole month; an official uptime, if the page stops publishing one, goes absent rather
  // than partial. Character.AI's June proves it: incident feed frozen 15 Jun, daily counters recorded
  // all 30 days. Saying "and uptime" made a claim the data contradicts.
  return `**Stale source (${n} service${one ? '' : 's'}):** ${names.join(', ')} — AIWatch can no longer read ${one ? 'its incident feed, which is' : 'their incident feeds, which are'} frozen at the last reachable fetch. The incident count covers only the window up to that cutoff, not the full month, so treat it as a floor rather than a verified picture. A frozen feed also removes ${one ? 'the service' : 'these services'} from the Score ranking.`
}

function buildIncidentTable(services, meta) {
  const withIncidents = services.filter(s => s.data.incidents > 0)
  const downtimeOf = s => (typeof s.data.totalDowntimeMin === 'number' ? s.data.totalDowntimeMin : -1)
  withIncidents.sort((a, b) => downtimeOf(b) - downtimeOf(a) || b.data.incidents - a.data.incidents)

  const rows = withIncidents.map(s => {
    const inc = s.data.incidents
    const avg = avgOverDivisor(s.data)
    const total = fmtDurationMin(s.data.totalDowntimeMin ?? null)
    const longest = fmtDurationMin(s.data.longestIncidentMin ?? null)
    const totalWithLongest = total === '—' ? '—' : `${total}${longest !== '—' ? ` (${longest})` : ''}`
    return `<tr><td>${serviceName(s.id, meta)}</td><td>${inc}</td><td>${totalWithLongest}</td><td class="hide-mobile">${longest}</td><td class="hide-mobile">${avg}</td></tr>`
  })

  // Zero-incident services (#29): a "confirmed zero" needs a real, CURRENT incident feed. Exactly one
  // condition disqualifies a service — a FROZEN feed (aiwatch#507): its zero means "nothing since the
  // cutoff", not "nothing happened". The stale-source caveat below covers those.
  //
  // There used to be a second bucket, "No incident feed", for bedrock/azureopenai, asserting AIWatch
  // had no reliable feed for them so their blank count was "monitoring coverage, not verified
  // incident-free operation". That was false. `worker/src/services.ts` reads bedrock's AWS Health
  // public events JSON (aiwatch#677 — one event per incident, real start and end timestamps) and
  // azureopenai's Azure RSS; both are archived, and bedrock's June 2026 archive carries a genuine
  // incident. Their zero is as observed as anyone else's. What they lack is an official uptime and a
  // probe — a Score problem, not a feed problem — and `buildRankingNote` says so.
  //
  // Use isStaleSource (flag-OR-constant) — not the raw STALE_SOURCE constant — so a service marked
  // stale by the archive's incidentSourceStale flag is handled even though the constant is now empty
  // (aiwatch#618 emptied it; the May 2026 archive still carries the flag).
  const zero = services.filter(s => s.data.incidents === 0)
  const confirmed = zero
    .filter(s => !isStaleSource(s))
    .map(s => serviceName(s.id, meta))
  const zeroLines = []
  if (confirmed.length) {
    const n = confirmed.length
    const via = n === 1 ? 'its status-page incident feed' : 'their status-page incident feeds'
    zeroLines.push(`**Zero incidents (${n} service${n === 1 ? '' : 's'}):** ${confirmed.join(', ')} — confirmed via ${via}.`)
  }
  // Stale-source caveat (aiwatch#507) — rendered whenever a stale service is in the report (by the
  // archive's incidentSourceStale flag or the STALE_SOURCE constant), regardless of incident count:
  // a frozen feed means count + uptime + Score are not current. Driven by isStaleSource, not the raw
  // constant, so it survives the aiwatch#618 emptying of STALE_SOURCE (the May archive's flag still fires).
  const staleLine = buildStaleSourceCaveat(services.filter(s => isStaleSource(s)).map(s => serviceName(s.id, meta)))
  if (staleLine) zeroLines.push(staleLine)
  const zeroIncLine = zeroLines.join('\n\n')

  // aiwatch-reports#152 — name the services whose blank Longest / Avg Resolution come from reconstructed entries.
  const reconstructed = withIncidents.filter(s => (s.data.incidentList || []).length === s.data.incidents && s.data.incidentList.every(e => e.derived))
  const reconstructedNote = reconstructed.length === 0 ? ''
    : `>\n> **Longest and Avg Resolution read "—" for ${joinNames(reconstructed, meta)}.** Every entry for ${reconstructed.length === 1 ? 'this service' : 'these services'} this month is reconstructed, so none carries a recovery time.\n`

  return {
    tableRows: rows.join('\n'),
    zeroIncLine,
    reconstructedNote,
  }
}

/**
 * The confidence of the SCORE THIS REPORT PRINTS. Every Score shown here is the calendar-month value
 * (`resolveMonthlyScore` / aiwatch#993), so the monthly confidence is the one that describes it;
 * `scoreConfidence` describes the build-day rolling snapshot, which the report stopped displaying.
 * `undefined` on a legacy archive (≤2026-05), which carries neither field.
 *
 * The two disagree in real data — verified 2026-08-03 against the live `archive:monthly:2026-07`,
 * where `fireworks` reads snapshot `medium` / monthly `high`; no committed `_data` archive carries a
 * disagreement, so this is not re-derivable from inside this repo. Every reader of "was this Score
 * computed with an uptime?" is therefore routed through here rather than answering it again:
 * aiwatch-reports#106 was that one question answered differently in different places.
 */
function printedScoreConfidence(s) {
  return s.data.monthlyScoreConfidence ?? s.data.scoreConfidence
}

// aiwatch#951/#962 — a figure the Score did not consume is wrong by construction. REFUSE the value
// rather than print "Official · 100.00%" beside a Score that was rescaled over /60 without it — that
// contradiction is the whole bug. Fail-safe, not fail-loud: withhold the number, because a warning in
// a CI log is not seen by whoever reviews the generated draft.
// Only decidable when the archive carries provenance; a pre-#962 archive has neither field.
//
// aiwatch-reports#106 — gated on the PRINTED score's confidence, not the build-day snapshot's. The
// implication that matters runs one way: when the archive carries a figure at all, it is the value
// `computeMonthlyScore` consumed, because aiwatch's monthly-archive.ts feeds the same
// `officialUptimeMap[id]` to that and to `resolveArchiveOfficialUptime`. The converse does NOT hold —
// a monthly-high service can reach us with no figure, which is what the #106 branch below reports.
// A worker-written archive cannot trip this check with the build-day confidence anyway (the worker
// already nulls the figure in exactly that case); the reachable subject is a HAND-PATCHED archive —
// the remedy that same branch prescribes — whose recovered figure the stale build-day confidence
// would otherwise refuse all over again.
// aiwatch-reports#106 — asks the SAME question `officialUptimeFor` answers, so the two cannot drift:
// "would a figure have resolved if the Score's confidence did not veto it?". Reading `officialUptime`
// directly made the two asymmetric — a row whose figure came from the legacy `uptime` fallback was
// withheld by the gate and reported by nobody.
function contradictsScore(s, id = s?.id) {
  const conf = printedScoreConfidence(s)
  return conf !== undefined && conf !== 'high' && resolveUptimeIgnoringConfidence(s, id) != null
}

// Does the PROVIDER publish no official uptime? A statement about THEM, and strictly narrower than
// "`officialUptimeFor` returned null", which also covers our own reasons for withholding a figure —
// the legacy chatgpt suppression, and a contradictory archive row. Conflating them would print
// "ChatGPT does not publish a comparable uptime percentage" (it publishes ~99%) on any regeneration
// of a legacy month. Never assert a provider fact the archive doesn't support.
// Modern archive: `officialUptime: null` says it outright. Legacy: the maintained set is the only
// evidence we have.
function publishesNoOfficialUptime(s, id = s?.id) {
  if (NEVER_PUBLISHES_UPTIME.has(id)) return true
  // aiwatch-reports#106 — except when the MONTHLY Score consumed an official uptime: that says the
  // provider published one and the archive lost the figure, which is the shape the #106 branch of
  // findUptimeInconsistencies reports. `officialUptime: null` is then a fact about our archive, not
  // about the provider, and the caption and buildWhy would otherwise assert the opposite out loud.
  if (s.data.monthlyScoreConfidence === 'high') return false
  const o = s.data.officialUptime
  if (o !== undefined) return o === null  // modern archive is authoritative
  return NO_PUBLIC_UPTIME.has(id)         // legacy archive: the maintained set is the only evidence
}

// aiwatch#951 — the generator trusts the archive's `officialUptime`, so it says out loud when the
// archive cannot be trusted. Two ways it can't be, and they get different treatment:
//
//   1. A CONTRADICTORY archive — DECIDABLE, so `contradictsScore` already withheld the value. This
//      only reports what was withheld, so the omission isn't itself silent.
//   2. An UNVERIFIABLE archive — NOT decidable, so this branch is deliberately fail-OPEN: it warns and
//      renders the figures anyway. The `officialUptime` field predates the fix (aiwatch#586), so a month
//      built by the OLD worker carries the field AND its sticky-last-non-null contamination,
//      indistinguishable from a correct one. `scoreConfidence`'s absence is the only provenance marker.
//      Withholding EVERY figure on that signal would blank the table for a probably-fine archive —
//      including the 2026-06 one, whose 31 official figures are correct (hand-verified) but which was
//      built before aiwatch#962 shipped, so it trips this branch. The escalation is human: the warning
//      is item #1 on the draft-PR checklist. Concretely: if the aiwatch#962 deploy slips past
//      2026-08-01, July's archive is contaminated and only that checklist stands between it and print.
//
// Returns human-readable messages; the caller decides how to surface them. Pure, so it is testable.
function findUptimeInconsistencies(services) {
  const messages = []
  for (const s of services) {
    // Read the raw fields, NOT officialUptimeFor — that already returned null for exactly these.
    if (NEVER_PUBLISHES_UPTIME.has(s.id)) continue
    if (contradictsScore(s)) {
      messages.push(
        `${s.id}: archive resolves an uptime of ${resolveUptimeIgnoringConfidence(s)} but the printed Score's ` +
        `confidence is "${printedScoreConfidence(s)}" — that Score was computed without any uptime, so ` +
        'the figure has been WITHHELD from the report (aiwatch#951). The archive is inconsistent; fix ' +
        'it at the source',
      )
    }
    // aiwatch-reports#106 — the MIRROR of the case above, and the one the tier split made visible.
    // `monthlyScoreConfidence: 'high'` means score.ts's `hasUptime` was true for the value
    // monthly-archive.ts feeds `computeMonthlyScore`, i.e. the MONTHLY Score — the one this report
    // prints — consumed an official uptime. When no figure survives to display beside it, the row
    // reads "No uptime": a claim about the PROVIDER, and a false one, since the provider published a
    // figure the worker's build-day gate happened to drop. Fail-OPEN like case 2 — the number is not
    // ours to invent — but the operator must see it, because the fix is upstream: recover the
    // month-end value from the worker's `history:{date}` archive (90d, unlike `daily:`'s 2d) and patch
    // `archive:monthly:{period}` (NOT /api/admin/rebuild-archive, which is not idempotent).
    if (s.data.monthlyScoreConfidence === 'high' && officialUptimeFor(s) === null) {
      messages.push(
        `${s.id}: monthlyScoreConfidence="high" — the monthly Score this report prints DID consume an ` +
        'official uptime — but the archive carries no figure to display, so anywhere this service is ' +
        'shown it reads "No uptime" (aiwatch-reports#106). Recover the month-end value from the ' +
        "worker's history:{date} keys and patch archive:monthly:{period} before publishing",
      )
    }
  }
  const hasProvenance = services.some(s => s.data.scoreConfidence !== undefined)
  if (!hasProvenance && services.some(s => s.data.officialUptime != null)) {
    messages.push(
      'this archive carries officialUptime but no scoreConfidence, so it was built before aiwatch#962 — ' +
      'its "Official" figures are UNVERIFIED and cannot be checked from here. Confirm the worker fix was ' +
      'deployed before this month was archived',
    )
  }
  return messages
}

/** Surface them where a human will see them: a GitHub Actions annotation in CI, stderr otherwise.
 *  stdout in CI, matching `lint-recurrence.js` and `@actions/core`'s own channel. */
function emitUptimeWarnings(messages, env = process.env) {
  for (const m of messages) {
    if (env.GITHUB_ACTIONS) console.log(`::warning::${m}`)
    else console.warn(`[generate-report] WARNING: ${m}`)
  }
  return messages.length
}

// #586 — resolve the value the 30-Day Uptime table should display for a service: the computed
// `officialUptime` figure (#1006 — AIWatch's own trailing-30-day computation), NOT the daily-counter
// `uptime` that feeds the Score. Returns null when the service has no comparable published metric (→ omitted).
// Also the single source of truth for `uptimeSourceLabel` and `buildWhy`'s zero-incident wording,
// so those three can never disagree about whether a service publishes an official uptime.
//   • Modern archives (≥2026-06, post-aiwatch#951) carry `officialUptime` explicitly and correctly:
//     a number shows, null omits. The worker emits it ONLY when the Score consumed it, so a
//     displayed "Official" figure can no longer sit beside a Score rescaled without one. This is
//     also what folds ChatGPT in — its daily-counter `uptime` is pessimistic (multi-component status
//     marks it degraded whenever any sub-component has an incident, e.g. 72.78% in May), but its
//     status-page `officialUptime` (~99%) is the real comparable figure. The archive is authoritative
//     here: do NOT re-gate on NO_PUBLIC_UPTIME, which wrongly drops Mistral and Perplexity (both
//     publish a real official uptime) and wrongly kept bedrock/azureopenai's synthetic pre-#713 100.
//   • Legacy archives (≤2026-05) lack the field (undefined) → fall back to the daily-counter
//     `uptime`, and only there does NO_PUBLIC_UPTIME apply: without it a measured figure would pose
//     as an official one. chatgpt is suppressed for the same reason (its legacy `uptime` is the
//     known-bad value), preserving the pre-#586 table + the manual May fixup on regeneration.
function officialUptimeFor(s, id = s?.id) {
  if (typeof s === 'string') {
    // The pre-aiwatch#951 signature was `(id)`. Fail with a legible message instead of
    // "Cannot read properties of undefined (reading 'officialUptime')" halfway through a report.
    throw new TypeError(`officialUptimeFor expects a { id, data } service, got the string "${s}"`)
  }
  if (NEVER_PUBLISHES_UPTIME.has(id)) return null
  // aiwatch-reports#106 — decide on the SCORE first, before deciding which field to read. A Score
  // whose confidence says it was computed without an uptime must not print one, whichever field the
  // figure would have come from: `officialUptime` present-and-contradictory (the aiwatch#951 case
  // below) or ABSENT, where the legacy `s.data.uptime` fallback would otherwise resolve a real
  // number for a rescaled Score. That second shape is mixed-provenance data — a partially migrated or
  // hand-edited archive — and gating only the first left it printing a real uptime percentage in the
  // 30-Day Uptime table beside a service ranked in the no-official-uptime tier. Refusing it here is
  // also what makes that tier's Uptime Source column a constant by CONSTRUCTION rather than by
  // assumption about what the worker writes (see MEDIUM_TABLE_HEAD). Legacy archives carry no
  // confidence at all → unaffected.
  const conf = printedScoreConfidence(s)
  if (conf !== undefined && conf !== 'high') return null
  return resolveUptimeIgnoringConfidence(s, id)
}

// The field-resolution half, with no confidence gate — shared with `contradictsScore` so the "what
// would print" question has one answer.
function resolveUptimeIgnoringConfidence(s, id = s?.id) {
  if (NEVER_PUBLISHES_UPTIME.has(id)) return null
  const o = s.data.officialUptime
  if (o !== undefined) return o           // modern archive: authoritative, null included
  if (NO_PUBLIC_UPTIME.has(id)) return null
  if (id === 'chatgpt') return null
  return s.data.uptime ?? null           // legacy archive: the measured figure is the best we have
}

// The caption under the Official Uptime table names the providers that publish no uptime. It used to
// be a hardcoded sentence in the template listing NO_PUBLIC_UPTIME verbatim — a third copy of the
// taxonomy that aiwatch#951 found drifted, so it claimed Mistral was excluded while Mistral sat IN
// the table. Now derived from `publishesNoOfficialUptime`.
//
// Deliberately NOT `officialUptimeFor(s) === null`, which is the table's gate: that is also null for
// rows WE withhold (the legacy chatgpt suppression; a row whose figure contradicted the Score). Those
// are absent from the table but are not non-publishers, and saying so would be a false claim about a
// provider — the same class of error as the "Official · 100.00%" this issue exists to remove. So the
// caption explains the providers, not every omission. Returns '' when none → the marker collapses.
function buildUptimeExclusionNote(services, meta) {
  const excluded = services
    .filter(s => publishesNoOfficialUptime(s))
    .map(s => serviceName(s.id, meta))
    .sort((a, b) => a.localeCompare(b))
  if (excluded.length === 0) return ''
  const list = excluded.length === 1 ? excluded[0]
    : excluded.length === 2 ? excluded.join(' and ')
    : `${excluded.slice(0, -1).join(', ')}, and ${excluded[excluded.length - 1]}`
  const one = excluded.length === 1
  const clause = one
    ? `does not publish a comparable uptime percentage on its status page — it's excluded`
    : `do not publish a comparable uptime percentage on their status pages — they're excluded`
  let note = `*${list} ${clause} from this table for that reason.`
  // xai is the one worth explaining: its page shows numbers, they just aren't comparable.
  if (services.some(s => s.id === 'xai' && publishesNoOfficialUptime(s))) {
    note += ` (${serviceName('xai', meta)}'s [status page](https://status.x.ai) does expose per-endpoint live success rates measured since its monitoring system's last restart, but those numbers are not directly comparable to the figures above.)`
  }
  return `${note}*`
}

function buildUptimeTable(services, meta) {
  const withUptime = services
    .map(s => ({ s, uptime: officialUptimeFor(s) }))
    .filter(x => x.uptime !== null && x.uptime !== undefined)
  withUptime.sort((a, b) => b.uptime - a.uptime)
  return withUptime.map(x =>
    `<tr><td>${serviceName(x.s.id, meta)}</td><td>${fmtPercent(x.uptime)}</td></tr>`,
  ).join('\n')
}

// ── Security section (refs aiwatch#290 / aiwatch#291) ───────────────
//
// Schema: archive.security is MonthlySecuritySummary in worker/src/monthly-archive.ts.
// `timeline` only present on OSV findings whose security:timeline:osv:{id} key existed at
// archive build time (#291). HN findings never carry a timeline.
//
// Returns the full markdown block (heading included) or '' when there's nothing to surface.

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low']

function fmtIso(d) {
  if (!d) return '—'
  // Sanitize: only emit a recognizable YYYY-MM-DD prefix. Falling through to `String(d)` would
  // leak unescaped pipes / newlines into a markdown table cell on a malformed `at` field.
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(d))
  return m ? m[1] : '—'
}

// One registry per security-alert source: the label the tables print, and the gloss the section
// Note uses. #111 was this list existing in THREE hand-maintained copies that drifted apart — the
// by-source table (which dropped `nvd` entirely when that source shipped worker-side, aiwatch#949),
// the per-finding `**Source:**` ternary, and the Note's prose enumeration. Registering a source
// here now reaches all three at once, which is the property the fix is actually for.
// A Map, not an object literal: `bySource` keys come from JSON, so a key like `toString` would
// hit Object.prototype on a plain lookup and render as an inherited function (or, once the label
// is read off it, as `undefined`). `Map.get` has no prototype chain, which removes that failure
// instead of guarding against it.
const SOURCES = new Map([
  ['osv', { label: 'OSV.dev', note: 'AI SDK package vulnerabilities', kind: 'SDK', kindNote: 'a CVE in an SDK/package you install (OSV)' }],
  ['hackernews', { label: 'Hacker News', note: 'security posts mentioning monitored services', kind: 'News', kindNote: 'security news / community discussion (Hacker News)' }],
  ['nvd', { label: 'NVD', note: 'first-party product CVEs', kind: 'Product', kindNote: "a CVE in the service's own product (NVD)" }],
])

// A key the registry does not know still renders, under its own name, rather than vanishing — the
// by-source table's only job is to reconcile with `Total alerts`. The characters that would break
// a markdown cell are stripped (cf. fmtIso above).
function sourceLabel(key) {
  return SOURCES.get(key)?.label ?? String(key).replace(/[|\n\r]/g, ' ')
}

// Names the sources THAT MONTH was monitored for, read from the archive's own `bySource` keys —
// a key is present (often at 0) for every source the sweep ran, so the key set is the record. Not
// the registry's current contents: NVD shipped 2026-07-16 (aiwatch#949), so a regenerated April
// would otherwise name a source nothing had looked for that month, next to a data-driven table
// correctly showing no NVD row. A key with no registry entry contributes its label without a gloss.
function buildSourceNote(bySource) {
  const parts = Object.keys(bySource || {}).map((key) => {
    const entry = SOURCES.get(key)
    return entry ? `${entry.label} (${entry.note})` : sourceLabel(key)
  })
  // No key set means nothing records what was swept, so there is no sentence to write. The
  // section still renders its total and tables — this is the one output shape deriving the Note
  // introduced that the old hardcoded string could not produce.
  if (parts.length === 0) return ''
  const list = parts.length <= 2
    ? parts.join(' and ')
    : `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`
  return `> **Note:** Security alerts captured during the month from ${list}. Section omitted for months without detections.`
}

function buildBySourceTable(bySource) {
  const rows = Object.entries(bySource || {})
    .filter(([, count]) => count > 0)
    // Largest first, key as the tie-break. The tie-break is load-bearing, not tidiness: July 2026
    // has two sources at 3, and without it their row order follows the producer's key order.
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([key, count]) => `| ${sourceLabel(key)} | ${count} |`)
  if (rows.length === 0) return ''
  return ['| Source | Count |', '|---|---|', ...rows].join('\n')
}

function buildBySeverityTable(bySeverity) {
  // Always render all four buckets — readers can scan severity at a glance even when zero.
  const headers = SEVERITY_ORDER.map(s => s.charAt(0).toUpperCase() + s.slice(1))
  const counts = SEVERITY_ORDER.map(s => bySeverity[s] ?? 0)
  if (counts.every(c => c === 0)) return ''
  return [
    `| ${headers.join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    `| ${counts.join(' | ')} |`,
  ].join('\n')
}

// aiwatch#1805 — with `byServiceSource` (archives built after it shipped), each service's count
// splits into one column per kind, using the dashboard card's Product / SDK / News labels. Older
// archives keep the two-column table.
const KIND_ORDER = ['nvd', 'osv', 'hackernews']

function buildByServiceTable(byService, limit = 5, byServiceSource) {
  const entries = Object.entries(byService || {})
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
  if (entries.length === 0) return ''
  const present = new Set(entries.flatMap(([name]) =>
    Object.entries(byServiceSource?.[name] || {}).filter(([, n]) => n > 0).map(([key]) => key)))
  if (present.size === 0) {
    const rows = entries.map(([name, count]) => `| ${name} | ${count} |`)
    return ['| Service | Count |', '|---|---|', ...rows].join('\n')
  }
  const kinds = [...KIND_ORDER.filter((k) => present.has(k)), ...[...present].filter((k) => !KIND_ORDER.includes(k)).sort()]
  const label = (key) => SOURCES.get(key)?.kind ?? sourceLabel(key)
  const rows = entries.map(([name, count]) =>
    `| ${name} | ${kinds.map((k) => byServiceSource[name]?.[k] ?? 0).join(' | ')} | ${count} |`)
  const legend = kinds.filter((k) => SOURCES.get(k)?.kindNote).map((k) => `- **${label(k)}**: ${SOURCES.get(k).kindNote}`)
  const table = [
    `| Service | ${kinds.map(label).join(' | ')} | Total |`,
    `|---|${kinds.map(() => '---|').join('')}---|`,
    ...rows,
  ].join('\n')
  return legend.length ? `${legend.join('\n')}\n\n${table}` : table
}

function buildTimelineDetails(timeline) {
  if (!Array.isArray(timeline) || timeline.length === 0) return ''
  // #291 timelines exist to show PROGRESSION (detected → fix_released → severity_changed → …).
  // A timeline whose only stage is the initial `detected` carries no progression: it merely
  // duplicates the `Detected:` bullet above it, or — when the alert's first-ever sighting predates
  // this month's collection window — contradicts it with an earlier date (aiwatch-reports#87).
  // Render only when a non-`detected` stage exists.
  if (!timeline.some(e => e && e.stage && e.stage !== 'detected')) return ''
  const rows = timeline.map(e =>
    `| ${e.stage ?? '—'} | ${fmtIso(e.at)} | ${e.severity ?? '—'} | ${e.fixedVersion ?? '—'} |`,
  )
  return [
    '<details markdown="1">',
    '<summary>Timeline</summary>',
    '',
    '| Stage | At (UTC) | Severity | Fix Version |',
    '|---|---|---|---|',
    ...rows,
    '',
    '</details>',
  ].join('\n')
}

function buildTopFindings(findings) {
  if (!Array.isArray(findings) || findings.length === 0) return ''
  const sections = findings.map((f, i) => {
    const sev = f.severity ? `\`${f.severity}\`` : '`unrated`'
    const titleLink = f.url ? `[${f.title}](${f.url})` : f.title
    const heading = `#### ${i + 1}. ${titleLink} · ${sev}`
    const meta = [
      `- **Source:** ${sourceLabel(f.source)}`,
      `- **Detected:** ${fmtIso(f.detectedAt)}`,
    ]
    if (f.service) meta.splice(1, 0, `- **Affected:** ${f.service}`)
    const timelineBlock = f.source === 'osv' ? buildTimelineDetails(f.timeline) : ''
    return [heading, '', meta.join('\n'), timelineBlock].filter(Boolean).join('\n')
  })
  return ['### Top Findings', '', ...sections].join('\n\n')
}

// aiwatch#1805 — kramdown attaches these classes to the table above it. assets/main.scss centres the
// counts and drops the mobile last-column min-width, which exists for wrapping text columns.
// `label-first` keeps a name column (Source, Service) left-aligned.
const NUMERIC_TABLE = '{: .numeric-table}'
const LABELLED_NUMERIC_TABLE = '{: .numeric-table .label-first}'

function buildSecuritySection(security) {
  // Schema-aligned fast paths — surface nothing when there's nothing to report.
  if (!security) return ''
  // Distinguish "no alerts this month" from "malformed archive". The worker writer
  // (summarizeSecurityAlerts) always sets totalAlerts; if it's missing while other fields
  // are populated, log so build-time CI / operators notice rather than silently dropping.
  if (typeof security.totalAlerts !== 'number') {
    if (security.topFindings?.length || security.bySource || security.bySeverity) {
      console.warn('[security] archive present but totalAlerts missing — section omitted')
    }
    return ''
  }
  if (security.totalAlerts <= 0) return ''

  const parts = [
    '## Security Alerts',
    '',
    buildSourceNote(security.bySource),
    '',
    `**Total alerts:** ${security.totalAlerts}`,
    '',
  ]

  const bySrc = buildBySourceTable(security.bySource || {})
  if (bySrc) parts.push('**By source**', '', bySrc, LABELLED_NUMERIC_TABLE, '')

  const bySev = buildBySeverityTable(security.bySeverity || {})
  if (bySev) parts.push('**By severity**', '', bySev, NUMERIC_TABLE, '')

  const bySvc = buildByServiceTable(security.byService || {}, 5, security.byServiceSource)
  if (bySvc) parts.push('**Most affected services**', '', bySvc, LABELLED_NUMERIC_TABLE, '')

  const top = buildTopFindings(security.topFindings || [])
  if (top) parts.push(top, '')

  parts.push('---', '')
  return parts.join('\n')
}

// ── Detection & RTT Degradation section (#28) ────────────────────────
// Auto-renders the "## Detection & RTT Degradation" section from the archive's `degradation`
// (RTT degradation rising edges, aiwatch#511/#512) and `detectionLead` (rare probe-first leads,
// aiwatch#369). The whole section is OMITTED when neither exists — the common case for months
// ≤ 2026-05 (no accumulator) and any month with no data — matching what 2026-04/2026-05 did by
// hand. Emits its own trailing `---` (like buildSecuritySection) so the marker carries no
// separator in the template. The #464 framing is fixed: RTT degradation as a signal, NOT any
// "faster than the official status page" headline.
const DETECTION_LEAD_MIN_SAMPLE = 5  // mirrors worker MIN_LEAD_SAMPLE_SIZE / canPresentLeadAverage

function fmtUtcMinute(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())} UTC`
}

function fmtLeadMin(ms) {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return '—'
  return `${Math.round(ms / 60000)}m`
}

// aiwatch-reports#165 — `degradation.events` starts on 2026-10-26 (aiwatch#1786), so October's
// follow-through covers six days of a month whose totals cover all of it.
const FOLLOW_THROUGH_FIRST_MONTH = '2026-11'

function followThroughCell(followed, eligible) {
  return eligible > 0 ? `${followed} of ${eligible} (${Math.round((followed / eligible) * 100)}%)` : '—'
}

function buildFollowThroughLines(archive) {
  const windows = archive.degradation.followThrough
  if (!(archive.period >= FOLLOW_THROUGH_FIRST_MONTH) || !Array.isArray(windows)) return []
  const rows = windows.filter(w => w.eligible > 0)
  if (!rows.length) return []
  return [
    '**Followed by a new official incident on the same service**, by time since the first spike:',
    '',
    '| Within | All Detections | Not on Status Page |',
    '|---|---|---|',
    ...rows.map(w => `| ${w.windowHours} hour${w.windowHours === 1 ? '' : 's'} | ${followThroughCell(w.followed, w.eligible)} | ${followThroughCell(w.noStatusFollowed, w.noStatusEligible)} |`),
    '',
    'Only detections whose whole window falls inside the month are counted here, so the denominators can be smaller than the totals above.',
    '',
  ]
}

function buildDetectionSection(archive, meta) {
  const deg = archive && archive.degradation
  const lead = archive && archive.detectionLead
  const hasDeg = deg && typeof deg.total === 'number' && deg.total > 0
  const examples = lead && Array.isArray(lead.topExamples) ? lead.topExamples : []
  const hasLeads = examples.length > 0
  if (!hasDeg && !hasLeads) return ''

  const parts = [
    '## Detection & RTT Degradation',
    '',
  ]

  if (hasDeg) {
    const byService = deg.byService || {}
    const noStatus = deg.noStatusByService || {}
    const ids = Object.keys(byService).sort((a, b) => (byService[b] || 0) - (byService[a] || 0))
    parts.push(
      '### RTT Degradation Detection',
      '',
      `AIWatch's direct RTT probes flagged **${deg.total}** RTT degradation signals this month, of which **${deg.noStatusTotal ?? 0}** were **not reflected on the providers' official status pages at the time of detection**.`,
      '',
    )
    // Only emit the table when there's a per-service breakdown — a total>0 with an empty
    // byService (shouldn't happen with real worker data) would otherwise render a bodyless table.
    if (ids.length) {
      parts.push(
        '| Service | RTT Degradations | Not on Status Page |',
        '|---|---|---|',
        ...ids.map(id => `| ${serviceName(id, meta)} | ${byService[id] || 0} | ${noStatus[id] || 0} |`),
        '',
      )
    }
    parts.push(...buildFollowThroughLines(archive))
    parts.push(
      "> A detection is a signal, not a confirmed outage — what is counted: [How AIWatch Works → Detection](https://ai-watch.dev/methodology#detection).",
      '',
    )
  }

  if (hasLeads) {
    parts.push(
      '### Early RTT Detections',
      '',
      '| Incident | Service | Probe Flagged (UTC) | Official Update (UTC) | Earlier By |',
      '|---|---|---|---|---|',
      ...examples.map(e => {
        const official = (e.detectedAt && typeof e.leadMs === 'number' && !Number.isNaN(new Date(e.detectedAt).getTime()))
          ? fmtUtcMinute(new Date(new Date(e.detectedAt).getTime() + e.leadMs).toISOString())
          : '—'
        return `| ${e.incId || '—'} | ${serviceName(e.svcId, meta)} | ${fmtUtcMinute(e.detectedAt)} | ${official} | ${fmtLeadMin(e.leadMs)} |`
      }),
      '',
    )
    // Averaged figure only above the sample-size gate (#464) — below it, show per-event rows only.
    if (typeof lead.count === 'number' && lead.count >= DETECTION_LEAD_MIN_SAMPLE && typeof lead.avgLeadMs === 'number') {
      parts.push(`**Average early detection**: ${fmtLeadMin(lead.avgLeadMs)} (across ${lead.count} events)`, '')
    }
    parts.push(
      '> Occasional cases where AIWatch\'s RTT probe flagged degradation before the official status update. Rare by design — the headline metric is degradation detection above, not a "faster than official" average.',
      '',
    )
  }

  parts.push('---', '')
  return parts.join('\n')
}

// "AI Prediction Accuracy" (aiwatch#827 F3) — scores AIWatch's published recovery estimates against
// what actually happened. Reads `archive.predictionAccuracy`, the worker-side aggregate (aiwatch#840,
// `summarizeAccuracy` over the durable `incident:history:{svcId}` corpus). Overall-only: the worker
// publishes no per-service split, so the coverage gate here is a minimum OVERALL sample rather than
// aiwatch-reports#45's per-service one — a handful of predictions is noise. Emits its own trailing
// `---` (like buildSecuritySection / buildDetectionSection); returns '' unless every figure it
// states is present and the sample clears the floor.
//
// Publishes summarizeAccuracy's three verdicts as three rows (aiwatch#1777). A two-way split
// (recovered by the bound / past it) counted an estimate more than twice the actual recovery as a
// success, so a wider estimate always read better; a one-row "accurate" figure read far-faster
// recoveries as misses. The rows are labelled as one partition so neither reading is available.
const PREDICTION_ACCURACY_MIN_SAMPLE = 10

// The five figures a scored set carries, or the reason it cannot be published. EVERY figure must be
// present: defaulting a missing count to 0 publishes "0 of 172", a measurement nobody took, and
// verdicts that do not partition `total` would print a count beside a percentage of something else.
// summarizeAccuracy guarantees both today; check rather than inherit the invariant from another repo.
function readAccuracyFigures(pa) {
  if (pa === null || typeof pa !== 'object') return { error: `is ${pa === null ? 'null' : `a ${typeof pa}`}, not an object` }
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
  const figures = {
    total: num(pa.total), accurate: num(pa.accurate), overPredicted: num(pa.overPredicted),
    underPredicted: num(pa.underPredicted), medianAbsErrorHours: num(pa.medianAbsErrorHours),
  }
  const missing = Object.keys(figures).filter((k) => figures[k] === null)
  if (missing.length) return { error: `is present but ${missing.join(', ')} missing or non-finite` }
  const { total, accurate, overPredicted, underPredicted, medianAbsErrorHours } = figures
  if (medianAbsErrorHours < 0) return { error: `carries a negative medianAbsErrorHours (${medianAbsErrorHours}) — impossible from a median of absolute values` }
  if (accurate + overPredicted + underPredicted !== total) {
    return { error: `verdicts do not sum to the total (${accurate}+${overPredicted}+${underPredicted} ≠ ${total})` }
  }
  return { figures }
}

// Whole percentages that sum to exactly 100 (largest remainder); rounding each row independently
// prints 99% or 101% often enough to read as an arithmetic error. `counts` must sum to more than 0.
function wholeShares(counts) {
  const total = counts.reduce((a, b) => a + b, 0)
  const exact = counts.map((c) => (c / total) * 100)
  const out = exact.map(Math.floor)
  const order = exact.map((x, i) => ({ i, r: x - Math.floor(x) })).sort((a, b) => b.r - a.r)
  const deficit = 100 - out.reduce((a, b) => a + b, 0)
  for (let k = 0; k < deficit; k++) out[order[k].i]++
  return out
}

function fmtErrorHours(errHours) {
  // fmtDurationMin renders <=0 as '—', which would read as "no data" for a genuinely tiny error.
  const errMin = Math.round(errHours * 60)
  return errMin < 1 ? '<1m' : fmtDurationMin(errMin)
}

// aiwatch#1777 — `archive.predictionBaseline`: the incidents whose service had a past-recovery
// figure, scored against the AI estimate and against the past median and past p80. Absent on
// archives written before it; a malformed one drops only this table, never the section.
function buildBaselineComparison(archive, scored, env) {
  const pb = archive && archive.predictionBaseline
  if (pb == null) return []
  const warn = (why) => {
    emitUptimeWarnings([`archive.predictionBaseline ${why} — the past-recovery comparison was OMITTED`], env)
    return []
  }
  if (typeof pb !== 'object') return warn(`is a ${typeof pb}, not an object`)
  const rows = [['AIWatch AI estimate', 'ai'], ['Past median recovery', 'pastMedian'], ['Past 80th-percentile recovery', 'pastP80']]
  const read = rows.map(([, key]) => ({ key, ...readAccuracyFigures(pb[key] ?? null) }))
  const bad = read.find((r) => r.error)
  if (bad) return warn(`.${bad.key} ${bad.error}`)
  const n = read[0].figures.total
  if (read.some((r) => r.figures.total !== n)) return warn('scores different incident sets')
  const ai = read[0].figures
  if (['accurate', 'overPredicted', 'underPredicted'].some((k) => ai[k] > scored[k])) {
    return warn(`.ai is not a subset of the ${scored.total} scored estimates`)
  }
  if (n < PREDICTION_ACCURACY_MIN_SAMPLE) {
    console.log(`[generate-report] AI Prediction Accuracy: ${n} incident(s) with a past-recovery figure, below the ${PREDICTION_ACCURACY_MIN_SAMPLE} floor — comparison omitted.`)
    return []
  }
  return [
    `**Against past recovery times.** Would a simpler rule have done as well? For **${n}** of these incidents the service had enough earlier recorded incidents to estimate from how long they took. The same incidents, scored against each estimate:`,
    '',
    '| Estimate | Within ½× to 1× | Under ½× | Took longer | Median absolute error |',
    '|---|---|---|---|---|',
    ...rows.map(([label], i) => {
      const f = read[i].figures
      return `| ${label} | ${f.accurate} | ${f.overPredicted} | ${f.underPredicted} | ${fmtErrorHours(f.medianAbsErrorHours)} |`
    }),
    '',
    `Recovered within ½× to 1× the estimate: **${read[0].figures.accurate}** of ${n} for the AI estimate, ${read[1].figures.accurate} for the past median, ${read[2].figures.accurate} for the past 80th percentile. Took longer than the estimate: ${read[0].figures.underPredicted}, ${read[1].figures.underPredicted} and ${read[2].figures.underPredicted}.`,
    '',
    '> The AI estimate is made after an incident opens, sometimes hours in; the past-recovery figures use only incidents that had ended before it started. That difference is not adjusted for.',
    '',
  ]
}

function buildPredictionAccuracySection(archive, month, env = process.env) {
  const pa = archive && archive.predictionAccuracy
  // Absence is a legitimate empty: buildMonthlyAccuracy returns null for a month it cannot summarize,
  // and always writes the key. A truthy aggregate that fails a check below is the producer sending
  // garbage — omitting THAT silently loses a section nobody notices is missing, so it goes to the
  // operator channel, the same split buildSecuritySection draws on `totalAlerts`.
  if (pa == null) return ''
  const { figures, error } = readAccuracyFigures(pa)
  if (error) {
    emitUptimeWarnings([`archive.predictionAccuracy ${error} — the AI Prediction Accuracy section was OMITTED`], env)
    return ''
  }
  const { total, accurate, overPredicted: early, underPredicted: late, medianAbsErrorHours: errHours } = figures
  // A thin month is a legitimate empty, not corruption — but the narrative runbook grounds every
  // prose claim in one of this report's own tables, and this one will not be there. Say why, on the
  // author-facing channel rather than the corruption alarm.
  if (total < PREDICTION_ACCURACY_MIN_SAMPLE) {
    console.log(`[generate-report] AI Prediction Accuracy: ${total} scored estimate(s), below the ${PREDICTION_ACCURACY_MIN_SAMPLE} floor — section omitted. Do not cite an accuracy figure in the narrative.`)
    return ''
  }

  const errLabel = fmtErrorHours(errHours)
  const [inPct, earlyPct, latePct] = wholeShares([accurate, early, late])

  return [
    '## AI Prediction Accuracy',
    '',
    `When an incident opens, AIWatch's AI publishes an estimated recovery window. **${total}** of those estimates could be scored against the incident's actual recovery in ${monthName(month)}. Median absolute error: **${errLabel}**.`,
    '',
    '| Metric | Value |',
    '|---|---|',
    `| Estimates scored | ${total} |`,
    `| Median absolute error | ${errLabel} |`,
    `| Recovered within ½× to 1× the estimate | ${accurate} (${inPct}%) |`,
    `| Recovered in under half the estimate | ${early} (${earlyPct}%) |`,
    `| Took longer than the estimate | ${late} (${latePct}%) |`,
    '',
    '> **How this is scored**: the estimate is the upper bound of the recovery window AIWatch published for that incident, and the error is the gap between that bound and the actual recovery. The three outcome rows add up to the estimates scored. One provider incident affecting several services is scored once. Not every incident carries an estimate, so this is a sample of the month\'s incidents — it is not comparable to the incident counts elsewhere in this report.',
    '',
    ...buildBaselineComparison(archive, figures, env),
    '---',
    '',
  ].join('\n')
}

// Auto-renders the "## N-Month Trend" section (aiwatch#637 quick-win / aiwatch-reports#41).
// Turns the snapshot into a directional signal. The CURRENT month comes from the
// freshly-fetched `archive`; PRIOR months from the committed `_data/{YYYY-MM}.json`
// snapshots (immutable history). Emits its own trailing `---` (like buildSecuritySection /
// buildDetectionSection) when ≥2 months exist AND at least one mover is found; otherwise
// returns '' (a lone first month, or a flat board, has no trend to show). The actual
// slope chart SVG is written by generate-charts.js under the same ≥2-month gate, so the
// `![](trend-chart.svg)` ref below never dangles. The multi-month math lives in
// generate-charts.js (buildTrendSeries / computeScoreMovers) — pure + unit-tested there.
// #605 Phase 3b — "Component Reliability" table: the WEAKEST curated component per multi-component
// service (archive.services[id].components — per-component monthly uptime, least-reliable-first,
// curated to the display set by aiwatch#605 Phase 3a). One row per service whose weakest surface is
// < COMPONENT_WEAK_THRESHOLD (signal-rich — skip all-healthy services), sorted weakest-first. The
// AIWatch differentiator: no competitor publishes a monthly per-component uptime ranking. EN-only,
// like the other data tables. Returns '' (section omitted) when nothing qualifies. Pure + tested.
const COMPONENT_WEAK_THRESHOLD = 99.9
function buildComponentReliabilitySection(archive, meta, month) {
  const services = archive && archive.services
  if (!services || typeof services !== 'object') return ''
  // Exclude the services the Score ranking itself excludes — withheld (no uptime + no probe),
  // stale-source (frozen/dead status page), and mid-month adds — mirroring buildTrendSection. A
  // service the report says it cannot rank should not appear in a reliability breakdown either;
  // in particular a service whose status page went dark contributes only a frozen partial window
  // (e.g. Character.AI, deactivated mid-June — a 6-day window, not comparable to the full-window
  // rows), which is exactly the mis-read the caption used to warn against (aiwatch-reports#91).
  const exclude = charts.buildMoverExclude(services, month)
  const rows = []
  for (const [id, s] of Object.entries(services)) {
    if (exclude.has(id)) continue
    const comps = s && Array.isArray(s.components) ? s.components : null
    if (!comps || comps.length < 2) continue // curation already ≥2; defensive
    const weakest = comps[0] // least-reliable-first
    // Number.isFinite (not typeof===number): a NaN uptime is typeof number and NaN>=99.9 is false,
    // so it would slip through and render "NaN%" + poison the weakest-first sort comparator.
    if (!weakest || !Number.isFinite(weakest.uptime) || weakest.uptime >= COMPONENT_WEAK_THRESHOLD) continue
    rows.push({ name: serviceName(id, meta), comp: weakest.name, uptime: weakest.uptime, count: comps.length })
  }
  if (rows.length === 0) return ''
  rows.sort((a, b) => a.uptime - b.uptime || a.name.localeCompare(b.name))
  const cell = (s) => String(s).replace(/\|/g, '\\|') // a component name with a literal | can't break the row
  return [
    '## Component Reliability',
    '',
    // The window is NOT the month: per-component counting is younger than the report, and a service
    // whose status page goes dark simply stops contributing days (aiwatch-reports#73). Say "the days
    // AIWatch could read its status page", which is what the ratio actually measures.
    "> AIWatch surfaces a **per-component uptime breakdown** — each multi-surface service's weakest component over the days AIWatch could read its status page, the surface most likely to be your bottleneck that a single service-level uptime number hides. It is a different measurement from the 30-Day Uptime table and **is not a Score input**; see [About This Report → Component Reliability](#about-this-report).",
    '',
    '| Service | Weakest Component | Uptime | Components |',
    '|---|---|---|---|',
    ...rows.map(r => `| ${cell(r.name)} | ${cell(r.comp)} | ${r.uptime.toFixed(2)}% | ${r.count} |`),
    '',
    '---',
  ].join('\n')
}

function buildTrendSection(month, archive, meta, dataDir = path.join(__dirname, '..', '_data')) {
  const currentEntry = charts.toMonthEntry(month, archive)
  if (!currentEntry) return ''
  const entries = charts.loadTrendEntries(month, currentEntry, { dataDir })
  if (entries.length < 2) return ''

  const trend = charts.buildTrendSeries(entries)
  // Exclude the services the Score ranking itself excludes (isScoreWithheld + stale source,
  // per buildScoreTable / the #29 note) so a trend mover never contradicts a report that
  // elsewhere states it does not rank that service. Keyed off the CURRENT month's archive.
  const exclude = charts.buildMoverExclude(archive.services, month)

  const movers = charts.computeScoreMovers(trend, { nameFor: id => serviceName(id, meta), exclude })
  if (!movers.declining.length && !movers.improving.length) return ''

  const notable = charts.computeNotableMovers(trend, { nameFor: id => serviceName(id, meta), exclude })

  const span = entries.length
  const parts = [
    `## ${span}-Month Trend`,
    '',
    `AIWatch Score direction over the last ${span} months (${entries[0].month} → ${month}). The lines plot each service's composite Score. **Notable Movers** below are NOT ranked by these lines — a service earns its place, and its order, by the largest change on *any* of three axes (Score, recovery time, or total downtime), which is why one with a small Score move can top the list on a downtime swing the chart cannot show.`,
    '',
    `![AIWatch Score ${span}-month trend](../assets/${month}/trend-chart.svg)`,
    '',
  ]

  if (notable.length) {
    parts.push('### Notable Movers', '')
    // Make the selection rule + the arrow semantics explicit (readers shouldn't have to guess
    // why these N appear): ranked by the single largest change across Score / MTTR / downtime,
    // 🔺/🔻 track that change — not Score — and it is bold where the metrics disagree.
    parts.push(
      `*The ${notable.length} services whose **Score, recovery time (MTTR), or total downtime** changed most over the window (ranked by the largest single change, not a fixed threshold). 🔺 / 🔻 mark whether the change that ranked each service here improved or worsened. Where the three metrics move in different directions, that change is in **bold** — so a service can show a small Score gain yet land here, and read 🔻, because its downtime regressed.*`,
      '',
    )
    parts.push(...notable.map(m => fmtMoverLine(m)))
    parts.push('')
  }

  if (crossesScoreMethodCutover(entries[0].month)) {
    parts.push(
      `> **Scoring-method transition**: Score points before June 2026 were produced two different ways, and both changed at that boundary — so **for every service**, a Score delta spanning it compares two different measurements rather than two months of the same one. First, the earlier points are a snapshot of a rolling 30-day window taken on the day the report was built, whereas June onward scores the report month itself. Where both figures exist for the same month, they agree exactly for about a quarter of services and sit within two points for over half — but reach ten points apart at the extreme. Second, the earlier points predate a change that stopped inventing an uptime figure for services with no official uptime, which had scored those services (e.g. Deepgram) on an assumed ~99.5% uptime, later dropped. Read a Score delta across this boundary as directional, not exact. The MTTR and total-downtime deltas are measured from the incident record throughout and are unaffected.`,
      '',
    )
  }
  if (charts.crossesDowntimeRuleChange(entries.map(e => e.month))) {
    parts.push(
      `> **Downtime counting changed in September 2026**: from then on, time when several incidents were open at once counts once, and incidents opened by a provider's automatic monitor count as downtime. MTTR and downtime for the earlier months above are recounted from those months' incident records under the new rule, so they can differ from the figures in those months' own reports.`,
      '',
    )
  }
  if (trend.partialMonths.size) {
    parts.push(
      `> **Partial month**: ${[...trend.partialMonths].join(', ')} had fewer than a full month of monitoring — its point is indicative, not a full-month comparison. MTTR / downtime show "—" for any month a service recorded zero incidents.`,
      '',
    )
  }
  parts.push('---', '')
  return parts.join('\n')
}

// Signed duration delta (MTTR / downtime): "+5h 12m" / "−18m" / "±0".
function fmtDurationDelta(mins) {
  if (mins === null || mins === undefined || Number.isNaN(mins)) return ''
  if (mins === 0) return '±0'
  return `${mins > 0 ? '+' : '−'}${fmtDurationMin(Math.abs(mins))}`
}

// One Notable-Movers bullet: direction marker + name, then Score · MTTR · Downtime with the
// axis that moved most bolded only when the axes move in different directions. Each axis prints every month of the window; a month with no
// value renders as "—". Uptime is intentionally absent (see computeNotableMovers).
function fmtMoverLine(m) {
  const arrow = m.declining ? '🔻' : '🔺'
  const segs = []

  const path = m.score.points.map(p => p.score ?? '—').join(' → ')
  let s = `Score ${path} (${charts.fmtScoreDelta(m.score.delta)})`
  // +1 better, −1 worse: a higher Score is better, a higher MTTR / downtime is worse.
  const directions = [Math.sign(m.score.delta || 0), -Math.sign(m.mttr.delta || 0), -Math.sign(m.downtime.delta || 0)]
  const mixed = directions.includes(1) && directions.includes(-1)
  if (mixed && m.emphasize === 'score') s = `**${s}**`
  segs.push(s)

  // MTTR / downtime: every month of the window, "—" for a month with no value (a zero-incident month is
  // null in the archive, and fmtDurationMin also renders a literal 0 as "—"). The Δ is computeNotableMovers'
  // delta — first month WITH data to the window's last month — and is omitted when that delta is null.
  const span = (field, o) => {
    const path = m.score.points.map(p => fmtDurationMin(p[field])).join(' → ')
    return o.delta === null ? path : `${path} (${fmtDurationDelta(o.delta)})`
  }
  let t = `MTTR ${span('mttr', m.mttr)}`
  if (mixed && m.emphasize === 'mttr') t = `**${t}**`
  segs.push(t)

  let d = `downtime ${span('downtime', m.downtime)}`
  if (mixed && m.emphasize === 'downtime') d = `**${d}**`
  segs.push(d)

  return `- ${arrow} **${m.name}** — ${segs.join(' · ')}`
}

function buildLatencyTable(services, meta) {
  const withLatency = services.filter(s => s.data.avgLatencyMs !== null)
  // Competition rank with ascending sort: negate avgLatencyMs so competitionRank's
  // descending comparator yields "faster = higher rank" and ties get "N=" suffix.
  const ranked = competitionRank(withLatency, s => -s.data.avgLatencyMs)

  // The p95 / Spikes / vs-Last-Month columns were dropped (#17) — they rendered a literal "—" in
  // every cell, every month. `p95LatencyMs` / `latencySpikes` ARE in the archive now, so re-enabling
  // either is just appending a column here (the old note claiming "only p75 exists in the archive"
  // was stale). `p50LatencyMs` is deliberately NOT one of them — see buildResponsivenessSection:
  // this table is the network-latency reference, not the Score's input:
  //   p95 (ms)      ← s.data.p95LatencyMs
  //   Spikes        ← s.data.latencySpikes
  //   vs Last Month ← delta from s.data.prevMonthLatencyMs (or read the prior archive)
  const header = [
    '| Rank | Service | p75 (ms) |',
    '|---|---|---|',
  ]
  const rows = ranked.map(r =>
    `| ${r.rankLabel} | ${serviceName(r.item.id, meta)} | ${Math.round(r.item.data.avgLatencyMs)} |`,
  )
  return [...header, ...rows].join('\n')
}

// #76 / aiwatch#1002 — the Responsiveness component's two inputs, in their OWN section rather than as
// columns on the p75 table above. Deliberate, and the report's own structure already argues for it:
// the Uptime component (40%) has its own section, and the p75 table's caption explicitly promises it is
// a network-latency reference and NOT the Score's input. Adding p50 there would falsify that caption
// and the /methodology cards that mirror it, and would rebuild the score-vs-latency mixing the p75
// framing exists to prevent.
//
// Shows the raw persisted p50 + cvCombined only, never the derived sub-scores. Those come from tuned
// constants in the worker's score.ts (REFERENCE_MS / REFERENCE_CV / P50_FLOOR_MS, retuned per aiwatch#132)
// which this repo cannot import — restating the formula here, in prose in another repo with nothing
// pinning it, is a parallel copy that goes silently false the next time those constants move (the drift
// aiwatch#1002 item 7 warns about). The caption links /methodology for the formula rather than repeating
// its numbers, and the caption test asserts no `exp(` leaks back in.
function buildResponsivenessSection(archive, meta, month) {
  const services = archive && archive.services
  if (!services || typeof services !== 'object') return ''
  // Same exclusions as the ranking and the component breakdown: a service the report says it cannot
  // rank has no business in a Score-component table (buildComponentReliabilitySection's reasoning).
  const exclude = charts.buildMoverExclude(services, month)
  const rows = []
  for (const [id, s] of Object.entries(services)) {
    if (exclude.has(id)) continue
    // `== null`, NOT `!== null`: the key is ABSENT on archives written before aiwatch#1054, and
    // `undefined !== null` is true — the p75 table's idiom would pass absence straight into Math.round
    // as NaN. Also NOT filtered on avgLatencyMs: an inheriting service (claudecode→claude,
    // codex→openai — aiwatch#883) is scored on its parent's probe, so it HAS a p50 while its own
    // avgLatencyMs is null. Filtering on that would drop exactly the rows inheritance exists to serve.
    if (!s || s.p50LatencyMs == null) continue
    rows.push({ name: serviceName(id, meta), p50: s.p50LatencyMs, cv: s.cvCombined })
  }
  if (rows.length === 0) return '' // pre-aiwatch#1054 month → the whole section collapses, no empty table
  rows.sort((a, b) => a.p50 - b.p50 || a.name.localeCompare(b.name))
  return [
    '## Responsiveness Inputs (Score Component)',
    '',
    "> **This table feeds the Score.** These are the two figures the **Responsiveness** component (20% of",
    "> the AIWatch Score) was computed from this month: each service's median (p50) probe RTT, and the",
    '> combined coefficient of variation (CV) of that RTT — day-to-day movement plus the p95/p50 spread.',
    '> **Lower is better for both**: a fast service still scores poorly here if it is erratic.',
    '>',
    '> Do not confuse it with [API Response Time — Monthly p75](#api-response-time--monthly-p75) further',
    '> down. That table probes the **same endpoints** but its p75 figure is **not part of the Score** —',
    '> it is a network-speed reference only. This one is scored; that one is not.',
    '> [How each figure becomes a sub-score →](https://ai-watch.dev/methodology#score)',
    '',
    '| Service | p50 RTT | RTT variation (CV) |',
    '|---|---|---|',
    ...rows.map(r => `| ${r.name} | ${Math.round(r.p50)} ms | ${r.cv == null ? '—' : r.cv.toFixed(2)} |`),
    '',
    '---',
    '',
  ].join('\n')
}

// ── Template filling ─────────────────────────────────────────────────
function monthName(month) {
  const [, mm] = month.split('-').map(Number)
  const names = ['', 'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December']
  return names[mm]
}

function lastDayOfMonth(month) {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

function nextMonthName(month) {
  const [y, m] = month.split('-').map(Number)
  const nextM = m === 12 ? 1 : m + 1
  const nextY = m === 12 ? y + 1 : y
  return { name: monthName(`${nextY}-${String(nextM).padStart(2, '0')}`), year: nextY }
}

function todayUtc() {
  const d = new Date()
  return d.toISOString().slice(0, 10)
}

// Replace an empty table body (single row of empty <td> or `| |` cells) with generated rows.
// The template's placeholder rows look like `<tr><td></td>...</tr>` or `| 1 | | ... | |`.
function replaceTableBody(template, sectionHeading, replacement) {
  const lines = template.split('\n')
  const headIdx = lines.findIndex(l => l.trim().startsWith(`## ${sectionHeading}`))
  if (headIdx === -1) return template

  // Bound the search to this section only — the next `## ` marks the section boundary.
  // Without this, `findIndex` would cross into the next section's table, e.g., the
  // AIWatch Score (markdown) lookup could hit Incident Summary's <tbody> further down.
  const nextHead = lines.findIndex((l, i) => i > headIdx && l.trim().startsWith('## '))
  const sectionEnd = nextHead === -1 ? lines.length : nextHead

  // Prefer HTML <tbody>…</tbody> when present in this section.
  const htmlTbodyStart = lines.findIndex((l, i) => i > headIdx && i < sectionEnd && l.includes('<tbody>'))
  const htmlTbodyEnd = lines.findIndex((l, i) => i > headIdx && i < sectionEnd && l.includes('</tbody>'))
  if (htmlTbodyStart !== -1 && htmlTbodyEnd !== -1) {
    return [
      ...lines.slice(0, htmlTbodyStart + 1),
      replacement,
      ...lines.slice(htmlTbodyEnd),
    ].join('\n')
  }

  // Fall back to markdown `| Rank |` table within this section.
  const mdHeader = lines.findIndex((l, i) => i > headIdx && i < sectionEnd && l.trim().startsWith('| Rank |'))
  if (mdHeader !== -1) {
    let end = mdHeader + 2  // skip header + separator
    while (end < sectionEnd && lines[end].trim().startsWith('|')) end++
    return [
      ...lines.slice(0, mdHeader),
      replacement,
      ...lines.slice(end),
    ].join('\n')
  }

  return template
}

function servicesFromArchive(archive) {
  return Object.entries(archive.services).map(([id, data]) => {
    const { score, grade } = charts.resolveMonthlyScore(data)
    return { id, data: { ...data, score, grade } }
  })
}

// ── At a glance (aiwatch-reports#162) ────────────────────────────────
const GLANCE_GROUPS = ['apps', 'agents', 'builders']
const GLANCE_GROUP_KO = { apps: 'AI 앱', agents: '코딩 에이전트', builders: '앱 빌더' }

function longestIncident(data) {
  const mins = data.longestIncidentMin
  if (typeof mins !== 'number' || mins <= 0) return null
  const list = data.incidentList || []
  const match = list.filter(inc => inc?.durationMin === mins)
  const complete = list.length > 0 && list.length >= data.incidents
  return { durationMin: mins, startedAt: match.length === 1 ? match[0].startedAt : null, merged: complete && match.length === 0 }
}

function prevCountIsPartial(p, prevMonth) {
  if (!isRecentlyAdded({ data: p }, prevMonth)) return false
  return !(p.incidentList || []).some(inc => typeof inc?.startedAt === 'string' && inc.startedAt.slice(0, 10) < p.addedAt)
}

function prevIncidentsOf(id, prevArchive, prevMonth) {
  if (!prevArchive?.services) return null
  if (typeof prevArchive.daysCollected === 'number' && prevArchive.daysCollected < charts.daysInMonthOf(prevMonth)) return null
  const p = prevArchive.services[id]
  if (!p) return 'new'
  if (typeof p.incidents !== 'number' || isStaleSource({ id, data: p }) || prevCountIsPartial(p, prevMonth)) return null
  return p.incidents
}

function buildReaderSummary(services, meta, prevArchive, prevMonth) {
  const groups = GLANCE_GROUPS.map(group => {
    const facts = services
      .filter(s => meta[s.id]?.group === group && !isStaleSource(s))
      .map(s => {
        const prevIncidents = prevIncidentsOf(s.id, prevArchive, prevMonth)
        return {
          id: s.id,
          name: serviceName(s.id, meta),
          incidents: s.data.incidents,
          prevIncidents,
          longest: longestIncident(s.data),
        }
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
    return { group, facts }
  }).filter(g => g.facts.length > 0)
  return { groups }
}

function fmtDurationKo(mins) {
  const h = Math.floor(mins / 60)
  const m = Math.round(mins % 60)
  if (h === 0) return `${m}분`
  if (m === 0) return `${h}시간`
  return `${h}시간 ${m}분`
}

function escapeHtml(text) {
  return String(text).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
}

function shortMonth(month) {
  return monthName(month).slice(0, 3)
}

function changeCell(f, newLabel, sameLabel) {
  if (f.prevIncidents === 'new') return newLabel
  if (f.prevIncidents === null) return '—'
  const d = f.incidents - f.prevIncidents
  return d === 0 ? sameLabel : `${d > 0 ? '▲' : '▼'} ${Math.abs(d)}`
}

function prevCell(f) {
  return typeof f.prevIncidents === 'number' ? String(f.prevIncidents) : '—'
}

function keepTogether(text) {
  return text.replace(/ /g, '\u00a0')
}

function longestCellEn(f) {
  if (!f.longest) return '—'
  const dur = keepTogether(fmtDurationMin(f.longest.durationMin))
  if (f.longest.merged) return `${dur} (overlapping incidents)`
  if (!f.longest.startedAt) return dur
  const d = new Date(f.longest.startedAt)
  return `${dur} · ${keepTogether(`${d.getUTCDate()} ${d.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' })}`)}`
}

function longestCellKo(f) {
  if (!f.longest) return '—'
  const dur = keepTogether(fmtDurationKo(f.longest.durationMin))
  if (f.longest.merged) return `${dur} (겹친 장애 합산)`
  if (!f.longest.startedAt) return dur
  const d = new Date(f.longest.startedAt)
  return `${dur} · ${keepTogether(`${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`)}`
}

function anchorIfPresent(md, re) {
  return re.test(md) ? anchorForHeading(md, re) : null
}

function glanceLinks(md) {
  return {
    incidents: anchorIfPresent(md, /^## (Incident Summary)$/m),
    notable: anchorIfPresent(md, /^## (Notable Incidents)$/m),
    recommendations: anchorIfPresent(md, /^## (Recommendations)$/m),
  }
}

function glanceTable(facts, head, row) {
  return [
    '<table class="numeric-table label-first glance-table">',
    '<thead>',
    `<tr><th rowspan="2">${head.service}</th><th colspan="3">${head.incidents}</th><th rowspan="2">${head.longest}</th></tr>`,
    `<tr><th>${head.month}</th><th>${head.prev}</th><th>${head.change}</th></tr>`,
    '</thead>',
    '<tbody>',
    ...facts.map(f => `<tr data-service="${f.id}">${row(f).map(c => `<td>${c}</td>`).join('')}</tr>`),
    '</tbody>',
    '</table>',
  ]
}

function renderGlanceEn(summary, month, prevMonth, links) {
  const out = ['## At a Glance', '']
  out.push(
    '> This report covers incidents that providers posted on their status pages, plus AIWatch\'s own measurements. It does not measure the quality of a model\'s answers. Providers split incidents differently, so here each count is compared only with the same service\'s previous month, not with other services.',
    '',
  )
  for (const g of summary.groups) {
    const label = GROUP_LABELS[g.group][1]
    out.push(`**${label.charAt(0).toUpperCase()}${label.slice(1)}**`, '')
    const head = { service: 'Service', incidents: 'Incidents', longest: 'Longest incident (duration · start date)', month: shortMonth(month), prev: shortMonth(prevMonth), change: 'Change' }
    out.push(...glanceTable(g.facts, head, f => [escapeHtml(f.name), f.incidents, prevCell(f), changeCell(f, 'new', 'no change'), longestCellEn(f)]), '')
  }
  const jumps = [
    links.incidents && `Did a tool you use have problems? [Incident Summary](#${links.incidents})`,
    links.notable && `The biggest incidents: [Notable Incidents](#${links.notable})`,
    links.recommendations && `Choosing a service: [Recommendations](#${links.recommendations})`,
  ].filter(Boolean)
  if (jumps.length) out.push('**Where to look next**', '', ...jumps.map(j => `- ${j}`))
  return out.join('\n').trimEnd()
}

function renderGlanceKo(summary, month, prevMonth, links) {
  const out = ['<details>', '<summary><strong>At a glance in Korean</strong></summary>']
  out.push('<p>이 리포트는 제공업체가 상태 페이지에 올린 장애와 AIWatch의 직접 측정을 다룹니다. 모델 답변의 품질은 측정하지 않습니다. 제공업체마다 장애를 나누는 기준이 달라, 여기서는 건수를 다른 서비스가 아니라 같은 서비스의 지난달과만 비교합니다.</p>')
  for (const g of summary.groups) {
    const prevKo = `${Number(prevMonth.slice(5))}월`
    const head = { service: '서비스', incidents: '장애 건수', longest: '가장 긴 장애 (지속 시간 · 시작일)', month: `${Number(month.slice(5))}월`, prev: prevKo, change: `${prevKo} 대비` }
    out.push(`<p><strong>${GLANCE_GROUP_KO[g.group]}</strong></p>`, ...glanceTable(g.facts, head, f => [escapeHtml(f.name), f.incidents, prevCell(f), changeCell(f, '새로 추가', '변동 없음'), longestCellKo(f)]))
  }
  const jumps = [
    links.incidents && `쓰는 도구에 문제가 있었는지: <a href="#${links.incidents}">Incident Summary</a>`,
    links.notable && `큰 장애: <a href="#${links.notable}">Notable Incidents</a>`,
    links.recommendations && `서비스 고르기: <a href="#${links.recommendations}">Recommendations</a>`,
  ].filter(Boolean)
  if (jumps.length) out.push('<p><strong>더 보기</strong></p>', '<ul>', ...jumps.map(j => `<li>${j}</li>`), '</ul>')
  out.push('</details>')
  return out.join('\n')
}

function injectGlance(md, summary, month, prevMonth) {
  if (summary.groups.length === 0) return md.replace(/<!-- AT_A_GLANCE -->\n*/, '')
  const links = glanceLinks(md)
  return md.replace('<!-- AT_A_GLANCE -->', () => `${renderGlanceEn(summary, month, prevMonth, links)}\n\n${renderGlanceKo(summary, month, prevMonth, links)}`)
}

function fillTemplate(template, month, archive, meta) {
  const [year] = month.split('-').map(Number)
  const mName = monthName(month)
  const lastDay = lastDayOfMonth(month)
  const publishDate = todayUtc()
  // Published-month is deterministic: always the month immediately following the
  // report period (April report → Published: May). Deriving this from today's date
  // would re-stamp the header on catch-up re-runs (e.g. June re-generating April's
  // draft would claim "Published: June") — misleading to readers.
  const nxt = nextMonthName(month)
  const publishMonth = nxt.name

  // Extract service array from archive. aiwatch#993 — normalize each service's score/grade to the
  // CALENDAR-MONTH value here, at the single load point, so the ranking table, score chart, Summary
  // and buildWhy all read the same number the trend/Notable-Movers do (which resolve it in
  // toMonthEntry). Legacy archives without monthlyScore keep their build-day snapshot via the
  // fallback. The raw `officialUptime` field is left untouched here, but aiwatch-reports#106 made its
  // gating read the MONTHLY confidence (see `printedScoreConfidence`) so the gate describes the score
  // this normalization produces, not the build-day snapshot it replaced.
  const services = servicesFromArchive(archive)

  // aiwatch#951 — the uptime columns now trust the archive. Say so out loud when the archive can't
  // be trusted, rather than publishing fabricated "Official" figures silently (which is the bug).
  emitUptimeWarnings(findUptimeInconsistencies(services))

  // Build tables
  const scoreTable = buildScoreTable(services, meta, month)
  const rankingNote = buildRankingNote(services, meta, month)
  const { tableRows: incidentRows, zeroIncLine, reconstructedNote } = buildIncidentTable(services, meta)
  const uptimeRows = buildUptimeTable(services, meta)
  const latencyTable = buildLatencyTable(services, meta)

  let out = template

  // Header/frontmatter replacements
  out = out.replace(/\[MON\]/g, mName)
  out = out.replace(/\[MONTH\]/g, mName)
  out = out.replace(/\[YEAR\]/g, String(year))
  out = out.replace(/\[YYYY-MM-DD\]/g, publishDate)
  out = out.replace(/\[YYYY-MM\]/g, month)
  out = out.replace(/\[LAST_DAY\]/g, String(lastDay))
  out = out.replace(/\[PUBLISH_MONTH\]/g, publishMonth)
  out = out.replace(/\[NEXT_MONTH\]/g, nxt.name)
  // aiwatch-reports#97 — the monitored-service count is derived from the archive's service set, not
  // hardcoded in the template, so it never drifts as services are added. For a current-month run this
  // is the live roster (verified 2026-04/-05 match exactly); a back-generated old month reflects that
  // month's archived set.
  out = out.replace(/\[SERVICE_COUNT\]/g, String(services.length))
  // aiwatch-reports#98 — and the category breakdown beside it, counted over the same archive set so
  // the two can never disagree. Was a hand-maintained literal that drifted every month.
  emitBreakdownWarnings(findUngroupedServices(services, meta), services.length)
  out = out.replace(/\[SERVICE_BREAKDOWN\]/g, buildServiceBreakdown(services, meta))

  // aiwatch-reports#74 — resolve `[SCORE_ANCHOR]` from the heading that actually shipped, rather
  // than hand-slugging it in the template. The old template asked a human to substitute a lowercase
  // `[month]`/`[year]` inside the anchor (the generator only substitutes the UPPERCASE forms), and
  // June 2026 was published with a literal `#aiwatch-score--[month]-[year]-…` dead link.
  // Only resolved when the placeholder is present; when it is, a missing heading THROWS rather than
  // emitting another dead link (a template with neither is fine — several tests use one).
  if (out.includes('[SCORE_ANCHOR]')) {
    out = out.replace(/\[SCORE_ANCHOR\]/g, anchorForHeading(out, /^## (AIWatch Score .*)$/m))
  }

  // Draft — human reviewer flips to true before merge
  out = out.replace(/^published: true$/m, 'published: false')

  // Tables
  out = replaceTableBody(out, 'AIWatch Score', scoreTable)
  // Ranking-exclusion note (#29) — sits above the Score table; collapse the marker when
  // nothing is excluded so no stray blank line / double rule is left behind.
  if (rankingNote) {
    out = out.replace(/<!-- SCORE_RANKING_NOTE -->/, rankingNote)
  } else {
    out = out.replace(/\n*<!-- SCORE_RANKING_NOTE -->\n*/, '\n\n')
  }
  out = replaceTableBody(out, 'API Response Time', latencyTable)
  // Incident Summary + 30-Day Uptime use HTML <tbody>
  out = replaceTableBody(out, 'Incident Summary', incidentRows)
  out = replaceTableBody(out, '30-Day Uptime', uptimeRows)
  // aiwatch#951 — the caption naming who is missing from that table, rendered from the same gate.
  const uptimeExclusionNote = buildUptimeExclusionNote(services, meta)
  if (uptimeExclusionNote) {
    out = out.replace(/<!-- UPTIME_EXCLUSION_NOTE -->/, uptimeExclusionNote)
  } else {
    out = out.replace(/\n*<!-- UPTIME_EXCLUSION_NOTE -->\n*/, '\n\n')
  }

  out = out.replace('<!-- RECONSTRUCTED_SERVICES -->\n', reconstructedNote)

  // Zero-incidents line — replace the placeholder comment
  out = out.replace(
    /\*\*Zero incidents \(N services\):\*\* <!-- List services with zero incidents inline -->/,
    zeroIncLine,
  )

  // Security section — the template carries `<!-- SECURITY_SECTION -->` plus a one-line
  // "do not hand-author" comment, placed right after the Observations `---` separator (and
  // with NO `---` of its own after it). buildSecuritySection emits the whole "## Security
  // Alerts" section *ending in its own trailing `---`* when archive.security has detections;
  // when empty it emits nothing, so we strip the marker + comment and let the preceding `---`
  // stand as the single separator before About. The `(?:---\n*)?` is a guard only — it would
  // absorb a literal `---` if one were ever placed after the marker (none is today).
  const securityBlock = buildSecuritySection(archive.security)
  if (securityBlock) {
    out = out.replace(/<!-- SECURITY_SECTION -->(?:\n*<!--[\s\S]*?-->)?/, securityBlock)
  } else {
    out = out.replace(/\n*<!-- SECURITY_SECTION -->(?:\n*<!--[\s\S]*?-->)?\n*(?:---\n*)?/, '\n\n')
  }

  // Detection & RTT Degradation section (#28) — same pattern as security: buildDetectionSection
  // emits the whole section (ending in its own `---`) when there's degradation/detectionLead
  // data, else nothing. When omitted, strip the marker + its one-line explainer comment AND the
  // trailing `---` so the preceding API-Response `---` stands as the single separator.
  const detectionSection = buildDetectionSection(archive, meta)
  if (detectionSection) {
    out = out.replace(/<!-- DETECTION_SECTION -->(?:\n*<!--[\s\S]*?-->)?/, detectionSection)
  } else {
    out = out.replace(/\n*<!-- DETECTION_SECTION -->(?:\n*<!--[\s\S]*?-->)?\n*(?:---\n*)?/, '\n\n')
  }

  // 3-Month Trend section (aiwatch-reports#41) — same marker pattern as security/detection:
  // buildTrendSection emits the whole section (ending in its own `---`) when ≥2 months of
  // archive history exist and there's a mover, else nothing. When omitted, strip the marker +
  // its explainer comment AND the trailing `---` so the preceding `---` stays the single rule.
  const trendSection = buildTrendSection(month, archive, meta)
  if (trendSection) {
    out = out.replace(/<!-- TREND_SECTION -->(?:\n*<!--[\s\S]*?-->)?/, trendSection)
  } else {
    out = out.replace(/\n*<!-- TREND_SECTION -->(?:\n*<!--[\s\S]*?-->)?\n*(?:---\n*)?/, '\n\n')
  }

  // Component Reliability section (aiwatch#605 Phase 3b) — same marker pattern. The section
  // emits its own trailing `---`; when omitted, strip the marker so the preceding Official
  // Uptime `---` stays the single rule before API Response Time.
  const responsivenessSection = buildResponsivenessSection(archive, meta, month)
  if (responsivenessSection) {
    out = out.replace(/<!-- RESPONSIVENESS_SECTION -->/, responsivenessSection)
  } else {
    out = out.replace(/\n*<!-- RESPONSIVENESS_SECTION -->\n*/, '\n\n')
  }
  const componentSection = buildComponentReliabilitySection(archive, meta, month)
  if (componentSection) {
    out = out.replace(/<!-- COMPONENT_RELIABILITY_SECTION -->/, componentSection)
  } else {
    out = out.replace(/\n*<!-- COMPONENT_RELIABILITY_SECTION -->\n*/, '\n\n')
  }

  // AI Prediction Accuracy section (aiwatch#827 F3) — same marker pattern as security/detection:
  // the section emits its own trailing `---` when the archive carries a usable aggregate, else
  // nothing. When omitted, strip the marker + its explainer comment so the preceding
  // Detection/API-Response `---` stays the single rule before Incident Summary. The `(?:---\n*)?`
  // is a guard only — it would absorb a literal `---` if one were ever placed after the marker
  // (none is today).
  const predictionSection = buildPredictionAccuracySection(archive, month)
  if (predictionSection) {
    out = out.replace(/<!-- PREDICTION_ACCURACY_SECTION -->(?:\n*<!--[\s\S]*?-->)?/, predictionSection)
  } else {
    out = out.replace(/\n*<!-- PREDICTION_ACCURACY_SECTION -->(?:\n*<!--[\s\S]*?-->)?\n*(?:---\n*)?/, '\n\n')
  }

  const prevMonth = charts.monthsBefore(month, 1)[0]
  const prevArchive = charts.readDataArchive(prevMonth, path.join(__dirname, '..', '_data'))
  out = injectGlance(out, buildReaderSummary(services, meta, prevArchive, prevMonth), month, prevMonth)

  return out
}

// ── Auto-draft narrative injection (refs aiwatch-reports#4) ──────────
//
// Closes the last "operator runs a local script and copy-pastes the output" gap
// in the Phase 1 pipeline. We reuse generate-summary.js's analyzer as a library,
// but feed it row-shape data derived DIRECTLY from `archive.services` rather
// than re-parsing the just-rendered markdown tables. Why direct: buildIncidentTable
// emits ONLY services with `incidents > 0` (zero-incident services are surfaced
// separately on a `**Zero incidents (N services):** …` prose line). If we re-parsed,
// the analyzer's `totalServices` and `zeroIncidents` counts would collapse to the
// incident-bearing subset and the Opening would report things like "0 services
// recorded zero incidents" on a calm month — silently wrong.
//
// Output placement:
//
//   • Opening narrative replaces the `<!-- Opening narrative ... -->` placeholder
//     in Key Insight — it's a single-paragraph summary that fits that slot 1:1.
//
//   • TL;DR (multiline: 4 bullets + Recommendations subsection + Recovery line)
//     is wrapped in a BEGIN/END HTML-comment fence and inserted right after the
//     `## Summary` heading, BEFORE the existing placeholder bullets. The operator
//     sees the auto-draft in the PR diff, adapts what they want into the bullets
//     below, then DELETES the fenced block before merge. The placeholder bullets
//     are left untouched so the operator's final form-factor never depends on
//     our generator's bullet labels matching the template's.
//
// Failure mode: if `archive.services` is empty/missing or the analyzer throws,
// we LOG and CONTINUE with the un-injected draft. The deterministic data pipeline
// (Score/Incident/Uptime/Latency tables + Security section) is the critical path;
// the narrative draft is a nice-to-have on top. Failing the workflow over a
// narrative-generation hiccup would block the data the operator does need.

// Synthesize analyzer-compatible row shapes from raw archive data. Mirrors the row
// vocabulary that generate-summary.analyze() reads. `Rankable` exists only here, and
// `analyze()` treats its absence as the pre-#106 behaviour. Including services without incidents
// lets `zeroIncidents.length` and `totalServices` reflect reality rather than the filtered table.
//
// aiwatch-reports#106 — every scored service stays in `scores`; a row that must not be RANKED is
// marked `Rankable: false` instead of being dropped. `analyze()` reads two different populations off
// this one array — the month's census (grade distribution, `isStable`, `unranked`, `totalServices`)
// and the ordered picks the draft turns into superlatives — and dropping rows silently rewrote the
// census: on the real 2026-06 archive it emptied `degrading`, which is one of the two conditions
// `generateOpening` requires before calling a month "relatively stable across all monitored services".
// Marking instead of dropping keeps the census whole and still stops the ordered picks from naming a
// service on an incomparable number.
//
// `Rankable` mirrors the ranking TABLE's own membership, not just the tier: `buildScoreTable` also
// drops withheld / stale / mid-month-added services (#591, reports#45), and a draft that calls one of
// those "riskiest" names a service the reader cannot find in the ranking. Verified on 2026-06: a
// tier-only hold-out promoted `helicone` — excluded from the table as recently-added — into
// "Riskiest this month".
function archiveToAnalysisRows(archive, meta, period) {
  const scores = []
  const incidents = []
  const heldOut = []
  for (const [id, data] of Object.entries(archive.services || {})) {
    const name = meta[id]?.name || id
    // aiwatch#993 — the auto-draft Summary/TL;DR narrates these score NUMBERS, so they must be the
    // calendar-month value the ranking table shows, not the build-day snapshot. Normalize the same
    // way the main load point (the `services` array) does, or the draft says "84/100" while the
    // table says "77".
    const { score, grade } = charts.resolveMonthlyScore(data)
    if (score !== null && score !== undefined) {
      const svc = { id, data: { ...data, score, grade } }
      const comparable = scoreTier(svc) === 'high'
      const inTable = !isScoreWithheld(svc) && !isStaleSource(svc) && !isRecentlyAdded(svc, period)
      // Held out for the TIER reason, and only when the service is actually in the second table —
      // `buildHeldOutNote` tells the reader it is "ranked in their own table", which is false for a
      // medium-tier service the ranking drops outright (stale feed, mid-month addition). Those keep
      // their real reason in the ranking note, which the note points at.
      if (!comparable && inTable) heldOut.push(name)
      scores.push({
        Service: name,
        Score: String(score),
        Grade: gradeLabel(grade),
        Confidence: confidence({ data }),
        Rankable: comparable && inTable,
      })
    }
    incidents.push({
      Service: name,
      Incidents: String(data.incidents ?? 0),
      'Total Downtime': fmtDurationMin(data.totalDowntimeMin ?? null),
      'Avg Resolution': fmtDurationMin(data.avgResolutionMin ?? null),
    })
  }
  scores.sort((a, b) => parseInt(b.Score) - parseInt(a.Score))
  return { scores, incidents, heldOut }
}

const SUMMARY_OPEN_MARKER = '<!-- BEGIN AUTO-DRAFT — review, then DELETE this entire block before merge -->'
const SUMMARY_CLOSE_MARKER = '<!-- END AUTO-DRAFT -->'

function injectAutoDraft(filled, opening, tldr) {
  let out = filled

  // 1. Key Insight: replace the opening-narrative comment with the generated text.
  //    The placeholder is verbatim from _templates/monthly-report.md — if a future
  //    template tweak changes the wording, the regex misses and Key Insight just
  //    keeps its placeholder. That's a soft-fail (visible in PR review) rather
  //    than a silent corruption. Naturally idempotent: a second call finds no
  //    placeholder and is a no-op.
  out = out.replace(
    /<!-- Opening narrative: 1 sentence summarizing the month, then 3 patterns -->/,
    opening,
  )

  // 2. Summary: insert the fenced auto-draft block right after the heading.
  //    Idempotent guard — if the document already carries an open marker, skip
  //    re-injection. CI's force-with-lease + branch reset (generate-report.yml)
  //    makes the double-call path unreachable in practice, but the guard pins
  //    "operator re-runs generate-report.js locally on an injected PR branch"
  //    to a no-op rather than stacking two fences.
  if (out.includes(SUMMARY_OPEN_MARKER)) return out

  //    Using `^## Summary$` with the `m` flag instead of a broader regex so we
  //    don't accidentally splice into any other heading that happens to contain
  //    the word "Summary" (e.g. `## Incident Summary` is the next ## section
  //    further down the page — we must NOT touch it).
  const draftBlock = [
    '',
    SUMMARY_OPEN_MARKER,
    '_Auto-generated narrative draft — English only; translate for the KO `<details>` block below._',
    '',
    tldr,
    '',
    SUMMARY_CLOSE_MARKER,
  ].join('\n')

  out = out.replace(/^## Summary$/m, `## Summary${draftBlock}`)

  return out
}

/**
 * aiwatch-reports#106 — the draft's own disclosure that some services could not compete for its
 * superlatives. Rendered INSIDE the auto-draft fence, not on the `::warning::` channel: that channel
 * is the archive-corruption alarm the generate-report workflow's PR checklist tells the operator to
 * treat as "the archive is broken and needs fixing at the source", and a routine, every-modern-month
 * message there teaches them the alarm is noise. The fence is read by the same person, in the PR
 * diff, and is deleted before merge — so the notice costs the published report nothing.
 *
 * Names only the no-official-uptime tier, and says so rather than implying it is the whole held-out
 * set: services dropped from the ranking outright (withheld / stale feed / added mid-month) are also
 * barred from these picks, and the ranking note above the Score table already names them with their
 * reason. '' for an empty set, so the caller's join collapses.
 */
function buildHeldOutNote(heldOut) {
  if (!heldOut || heldOut.length === 0) return ''
  // Carries its issue number so the string is greppable if it is ever lifted out of the fence with
  // the prose an author is instructed to adapt — it is styled like the template's own reader-facing
  // captions and would not otherwise look like scaffolding.
  return `\n> _Ranking language above excludes ${heldOut.join(', ')} — no official uptime, so their ` +
    'Score is not on the same scale and they are ranked in their own table (aiwatch-reports#106). ' +
    'Services excluded from the ranking entirely are named in the note above the Score table. Name ' +
    'any of them by hand if the month warrants it._'
}

// Extracted helper that wraps the full auto-draft path (archive→rows→analyze→inject)
// behind a single seam. Lets tests exercise both the happy path AND the catch arm
// (by passing a stub `summaryMod` whose `analyze` throws). main() routes through
// this so the failure-isolation contract — "narrative-generation failure never
// blocks the deterministic data pipeline" — is testable, not just documented.
function applyAutoDraft(filled, archive, meta, month, summaryMod = summary, momByService = {}) {
  try {
    const { scores, incidents, heldOut } = archiveToAnalysisRows(archive, meta, month)
    if (scores.length === 0 || incidents.length === 0) {
      console.warn(`[generate-report] Auto-draft skipped: no archive rows (scores=${scores.length}, incidents=${incidents.length}).`)
      return filled
    }
    const a = summaryMod.analyze(scores, incidents)
    // aiwatch-reports#106 — every Score-ORDERED pick now comes from `rankable`, which `ranked` being
    // non-empty no longer implies (a month whose every scored service is medium-tier, or excluded from
    // the table as stale/recently-added). `generateOpening`/`generateTldr` optional-chain those picks
    // straight into prose, so an empty pool prints the literal string "undefined" INSIDE the fence a
    // human is told to review rather than re-derive — it never reaches the catch arm below. Skip the
    // injection instead; the deterministic tables are unaffected.
    if (Array.isArray(a.rankable) && a.rankable.length === 0) {
      // The notice normally rides in the fence, but there is no fence on this path. The channel rule
      // is the one stated on buildHeldOutNote: it carries what the operator must act on before
      // publishing. Writing the whole Summary by hand qualifies; a routine every-month notice does not.
      emitUptimeWarnings([
        'auto-draft skipped entirely: no service this month has a Score on the main scale, so there ' +
        'is no ranking language to derive (aiwatch-reports#106). Write the Summary and Key Insight ' +
        'by hand, and say which scale the numbers are on',
      ])
      return filled
    }
    const opening = summaryMod.generateOpening(`${monthName(month)} ${month.split('-')[0]}`, a)
    const tldr = [summaryMod.generateTldr(a, incidents, momByService), buildHeldOutNote(heldOut)]
      .filter(Boolean).join('\n')
    return injectAutoDraft(filled, opening, tldr)
  } catch (err) {
    console.warn('[generate-report] Auto-draft injection failed (continuing with un-injected draft):', err instanceof Error ? err.message : err)
    return filled
  }
}

// ── AI retrospective narrative injection (refs aiwatch-reports#4 Phase 3) ──
//
// The Worker bakes an AI-generated retrospective draft into the archive at
// build time — `archive.narrative` (shape: MonthlyNarrativeDraft from
// worker/src/monthly-narrative.ts, refs aiwatch#426). This renders it into the
// Notable Incidents + Observations sections as fenced auto-draft blocks, the
// same operator-review pattern as the Summary/Key Insight injection above.
//
// Forward-compatible: archives written before aiwatch#426 (or months where AI
// generation failed) carry no `narrative` / `narrative: null` — injection is a
// no-op and the report keeps its hand-written placeholders.
//
// Each section gets its own marker pair so the idempotency guard is per-block
// and an operator deleting one fence doesn't disturb the other.

const NOTABLE_OPEN_MARKER = '<!-- BEGIN AUTO-DRAFT (Notable Incidents) — review, adapt into the entries below, then DELETE this entire block before merge -->'
const NOTABLE_CLOSE_MARKER = '<!-- END AUTO-DRAFT (Notable Incidents) -->'
const OBSERVATIONS_OPEN_MARKER = '<!-- BEGIN AUTO-DRAFT (Observations) — review, adapt into the bullets below, then DELETE this entire block before merge -->'
const OBSERVATIONS_CLOSE_MARKER = '<!-- END AUTO-DRAFT (Observations) -->'

// Render the Notable Incidents draft body: each AI-drafted incident as a ready
// `### N.` entry matching the template's structure, so the operator can lift
// entries directly. `e` fields come straight from MonthlyNarrativeDraft.
//
// Defensive against malformed elements: the Worker's parseMonthlyNarrative
// already validates incident rows, but the data crosses a KV JSON round-trip
// and a manual workflow_dispatch — a hand-edited / partially-written archive is
// reachable. Skip rows missing the load-bearing `title` / `narrative` fields
// (same rule as the Worker's own validator) rather than emitting the literal
// string "undefined" into the published report. Returns null when nothing
// valid remains — the caller treats null as "skip this section".
function buildNotableIncidentsDraft(notableIncidents, model) {
  const valid = notableIncidents.filter(
    e => e && typeof e.title === 'string' && typeof e.narrative === 'string',
  )
  if (valid.length === 0) return null
  const entries = valid.map((e, i) => [
    `### ${i + 1}. ${e.title}`,
    `**Affected**: ${typeof e.affected === 'string' && e.affected ? e.affected : '—'}`,
    `**Duration**: ${typeof e.durationLabel === 'string' && e.durationLabel ? e.durationLabel : '—'}`,
    '',
    e.narrative,
  ].join('\n'))
  return [
    NOTABLE_OPEN_MARKER,
    `_Auto-generated retrospective draft (${model}) — review for accuracy, adapt, then delete this block._`,
    '',
    entries.join('\n\n'),
    '',
    NOTABLE_CLOSE_MARKER,
  ].join('\n')
}

// Same defensive contract as buildNotableIncidentsDraft — keep only string
// observations, return null when none remain.
function buildObservationsDraft(observations, model) {
  const valid = observations.filter(o => typeof o === 'string' && o.trim().length > 0)
  if (valid.length === 0) return null
  return [
    OBSERVATIONS_OPEN_MARKER,
    `_Auto-generated retrospective draft (${model}) — review, adapt into prescriptive bullets, then delete this block._`,
    '',
    valid.map(o => `- ${o}`).join('\n'),
    '',
    OBSERVATIONS_CLOSE_MARKER,
  ].join('\n')
}

// Inject the archive's AI narrative into Notable Incidents + Observations.
// Returns `filled` unchanged when there's nothing to inject (no narrative,
// malformed narrative, or empty sections) — never throws.
function injectNarrativeDraft(filled, narrative) {
  // Forward-compat + failure isolation: null/absent/malformed → no-op.
  if (!narrative || typeof narrative !== 'object') return filled
  const model = typeof narrative.model === 'string' ? narrative.model : 'AI'
  let out = filled

  // Notable Incidents — insert the fenced block right after the heading.
  // `^## Notable Incidents$` (m flag) anchors the line so we don't splice into
  // any other heading. Idempotency: skip if the block is already present.
  const incidents = Array.isArray(narrative.notableIncidents) ? narrative.notableIncidents : []
  if (incidents.length > 0 && !out.includes(NOTABLE_OPEN_MARKER)) {
    const block = buildNotableIncidentsDraft(incidents, model)
    // block is null when every candidate row was malformed — skip rather than
    // splice an empty fence.
    if (block) out = out.replace(/^## Notable Incidents$/m, `## Notable Incidents\n\n${block}`)
  }

  // Observations — same pattern.
  const observations = Array.isArray(narrative.observations) ? narrative.observations : []
  if (observations.length > 0 && !out.includes(OBSERVATIONS_OPEN_MARKER)) {
    const block = buildObservationsDraft(observations, model)
    if (block) out = out.replace(/^## Observations$/m, `## Observations\n\n${block}`)
  }

  return out
}

// ── Main ─────────────────────────────────────────────────────────────
async function main() {
  const month = parseCliMonth(process.argv)
  console.log(`[generate-report] Generating draft for ${month}`)

  const [archive, meta] = await Promise.all([fetchArchive(month), fetchServiceMeta()])
  console.log(`[generate-report] Archive ready: ${Object.keys(archive.services).length} services, ${archive.daysCollected} days of uptime data`)

  let template
  try {
    template = fs.readFileSync(TEMPLATE_PATH, 'utf-8')
  } catch (err) {
    console.error(`[generate-report] Template not found at ${TEMPLATE_PATH}`)
    console.error('[generate-report] Expected _templates/monthly-report.md in the repo root.')
    throw err
  }
  const filled = fillTemplate(template, month, archive, meta)

  // aiwatch-reports#54 — month-over-month incident-count deltas, used to MoM-frame the
  // auto-draft "Most incidents" bullet AND the recurrence block's "133 → 85" hint.
  // Best-effort: an absent prior-month _data archive yields an empty map (no MoM tails).
  const dataDir = path.join(__dirname, '..', '_data')
  let momByService = {}
  try {
    momByService = buildMomIncidentDeltas(archive, meta, month, { dataDir })
  } catch (err) {
    console.warn('[generate-report] MoM delta computation failed (continuing without deltas):', err instanceof Error ? err.message : err)
  }

  // Auto-draft narrative is best-effort — never blocks the deterministic data pipeline.
  // applyAutoDraft swallows analyzer/parsing failures (logs `console.warn`, returns
  // `filled` unchanged); see its docstring above for the contract.
  let withDraft = applyAutoDraft(filled, archive, meta, month, summary, momByService)
  if (withDraft !== filled) {
    console.log('[generate-report] Injected auto-draft narrative (Opening → Key Insight; TL;DR → Summary).')
  }

  // AI retrospective narrative (aiwatch#426) — render archive.narrative into the
  // Notable Incidents + Observations sections. No-op when the archive carries no
  // narrative (pre-feature months / AI-failed builds). Wrapped defensively so a
  // malformed narrative can't break the report write.
  try {
    const beforeNarrative = withDraft
    withDraft = injectNarrativeDraft(withDraft, archive.narrative)
    if (withDraft !== beforeNarrative) {
      console.log('[generate-report] Injected AI retrospective draft (Notable Incidents + Observations).')
    } else if (!archive.narrative) {
      console.log('[generate-report] No archive.narrative — Notable Incidents / Observations keep their placeholders.')
    } else {
      // narrative is a truthy object but produced no injection — empty sections,
      // non-array fields, or every candidate row malformed. Surface it: a garbage
      // narrative from the Worker should be visible, not silently swallowed.
      console.warn('[generate-report] archive.narrative present but yielded no injection (empty or malformed) — sections keep their placeholders.')
    }
  } catch (err) {
    console.warn('[generate-report] Narrative injection failed (continuing without it):', err instanceof Error ? err.message : err)
  }

  // aiwatch-reports#54 — flag narrative subjects repeated across prior months. Best-effort:
  // a missing/corrupt prior month degrades (loadPriorNarrative skips it), never throws.
  try {
    const currentSubjects = computeCurrentSubjects(archive, meta, month, { dataDir })
    const priorMonths = loadPriorNarrative(month, { rootDir: OUT_DIR_ROOT })
    const flags = detectRecurrence(currentSubjects, priorMonths)
    const block = buildRecurrenceBlock(flags, { currentMonth: month, priorCount: priorMonths.length, momByService })
    const beforeRecurrence = withDraft
    withDraft = injectRecurrenceCheck(withDraft, block)
    if (withDraft !== beforeRecurrence) {
      console.log(`[generate-report] Injected RECURRENCE CHECK — ${flags.length} repeated subject${flags.length === 1 ? '' : 's'} (review, then DELETE the block before merge).`)
    } else if (flags.length === 0) {
      console.log('[generate-report] No narrative recurrence vs prior months.')
    }
  } catch (err) {
    console.warn('[generate-report] Recurrence check failed (continuing without it):', err instanceof Error ? err.message : err)
  }

  try {
    const before = withDraft
    withDraft = applyScoreChangeCheck(withDraft, archive, meta, month, dataDir)
    if (withDraft !== before) console.log('[generate-report] Injected SCORE CHANGE CHECK (review, then DELETE the block before merge).')
  } catch (err) {
    console.warn('[generate-report] Score change check failed (continuing without it):', err instanceof Error ? err.message : err)
  }

  const outDir = path.join(OUT_DIR_ROOT, month)
  fs.mkdirSync(outDir, { recursive: true })
  const outPath = path.join(outDir, 'index.md')
  fs.writeFileSync(outPath, withDraft)

  console.log(`[generate-report] ✓ Wrote ${month}/index.md (published: false)`)
  console.log(`[generate-report]   Review narrative sections (including AUTO-DRAFT), then flip published: true and merge.`)
}

// ── Narrative recurrence check (aiwatch-reports#54) ──────────────────
//
// The hand-authored narrative slots (Summary "High incident count" bullet, Key
// Insight patterns, Notable Incidents) have no memory of prior months, so the same
// framing recurs (Together AI filled the "High incident count" bullet in both Apr and May) and
// is only caught by a human at edit time. This injects a generate-time RECURRENCE
// CHECK block — the same class of mechanical gate #415 was on the aiwatch side:
// a passive "compare against last month" rule gets only probabilistic compliance.
//
// Two pure cores (unit-tested, no I/O): `extractNarrativeSubjects` reads the subject
// services out of a prior month's published index.md per slot; `detectRecurrence`
// flags any current-month subject that also filled the SAME slot in ≥2 of the last 3
// months. The I/O wrappers read the prior months + inject the block behind the same
// delete-before-merge fence as AUTO-DRAFT, and degrade gracefully (a missing/corrupt
// prior month is skipped, never thrown — same contract as the charts prior-month read).

// Slots we track. Most are keyed the same on the current-subject side (computeCurrentSubjects) and
// the prior-month side (extractNarrativeSubjects) so detectRecurrence can pair them.
//
// #61 — `summaryWatchOut` is the exception: it is evaluated by the **#55 pre-publish lint only**, and
// deliberately has NO current side at generate time. The two gates read different things. The lint
// compares two AUTHORED reports, so it can see a Watch out bullet. The #54 block runs while the report
// is still being drafted — the bullet does not exist yet — so computeCurrentSubjects predicts the
// current subjects from archive DATA (incident counts → the "High incident count" bullet, slowest
// recovery + movers → Key Insight). "Watch out" is editorial judgement with no data proxy: guessing it
// would warn about a bullet the author has not written. So the slot stays empty on that side, and
// detectRecurrence's `|| []` yields no generate-time flag by design, not by omission.
// That still closes #61: the lint runs BEFORE publish, which is the gate the Anthropic 3-peat needed.
// Wire a current side here only if a defensible data proxy appears — and update this note if so.
//
// It is a SEPARATE slot rather than folded into `summary` so a flag can name which bullet repeated
// (the two carry different narrative weight: a recurring high-incident count is often a true
// structural fact about a chatty status page, while a recurring "Watch out" is the editorial lede
// going stale).
//
// Which Summary bullets are tracked, and why the rest are not. Census over all four published
// reports (2026-03/04/05/06 — 03 is `published: true` and is a prior for the June window):
//   • Watch out (4/4)                    → TRACKED. Editorial concern bullet; its repeat is staleness.
//   • High incident count/noise (3/4)    → TRACKED already (#54, the proven Together AI repeat).
//   • Most reliable (4/4)                → excluded: the ranking's top, so repeats are structural.
//   • Riskiest this month (4/4)          → excluded: the ranking's bottom, same reason.
//   • Biggest improvement (1/4, June)    → excluded FOR NOW. Not structural like the two above, so a
//   • Best balance (1/4, March)            defensible future slot — but each has appeared once in four
//     months, so tracking it would be designing for a case we have never seen, against #54's founding
//     rule of targeting proven repeats and avoiding noise. Revisit if either becomes a fixture.
const RECURRENCE_SLOTS = ['summary', 'summaryWatchOut', 'keyInsight', 'notable']
const RECURRENCE_WINDOW = 3 // look back this many published months
const RECURRENCE_MIN = 2    // flag a subject repeated in ≥ this many of the window

const RECURRENCE_OPEN_MARKER = '<!-- BEGIN RECURRENCE CHECK — review, reframe around the change, then DELETE this entire block before merge -->'
const RECURRENCE_CLOSE_MARKER = '<!-- END RECURRENCE CHECK -->'

// Human label per slot for the injected block.
const RECURRENCE_SLOT_LABEL = {
  summary: "the Summary 'High incident count' bullet",
  summaryWatchOut: "the Summary 'Watch out' bullet",
  keyInsight: 'a Key Insight pattern',
  notable: 'Notable Incidents',
}

// Case/spacing-insensitive service-name key for cross-month matching. Prior-month
// names are read from rendered markdown (author-typed) so exact equality is unsafe.
const { normSubject } = charts

// Cross-month recurrence key: a renamed service keys by its id, so its old and new names match.
function subjectKey(s) {
  return charts.renamedServiceId(s) || normSubject(s)
}

// Text of a `## <heading>` section up to (excluding) the next top-level `## ` or EOF.
// Returns '' when the heading is absent. The Score heading carries a "— Month Year"
// suffix, so callers pass a prefix and we match `## <prefix>` to end-of-line. No `m`
// flag: the terminating `$` must mean end-of-STRING (EOF fallback), not end-of-line.
function sectionText(md, headingPrefix) {
  const esc = headingPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`\\n##\\s+${esc}[^\\n]*\\n([\\s\\S]*?)(?=\\n##\\s|$)`)
  const m = ('\n' + String(md)).match(re)
  return m ? m[1] : ''
}

// Service display-names the report names in its own AIWatch Score table — a
// self-contained lexicon so the prose slots can be scanned without external meta.
function serviceNameLexicon(md) {
  // aiwatch-reports#106 — BOTH ranking tables. The lexicon is what canonicalizes author-typed name
  // variants in the prose slots; reading only the first table would quietly stop canonicalizing
  // every medium-confidence service the moment the ranking split in two. Flattens every group, so
  // unlike the chart (which is positional and warns) an extra table would simply widen the lexicon —
  // harmless here: `canonicalizeToLexicon` resolves a prefix only when exactly one name matches, so
  // an extra name can at worst make a resolve ambiguous, and an ambiguous resolve keeps the author's
  // raw token rather than picking a wrong canonical name.
  return summary.parseTableGroups(md, 'AIWatch Score')
    .flat()
    .map(r => r.Service)
    .filter(Boolean)
}

// Fold an author-typed name variant onto its canonical Score-table name so cross-month
// matching survives spelling drift — the "High incident count" bullet says "Mistral" one
// month and "Mistral API" the next, but both are the same "Mistral API" Score row. Exact
// match wins; else a UNIQUE prefix-word-run resolve ("mistral" → "Mistral API"); an
// ambiguous or absent match keeps the raw token (never a wrong canonicalization).
function canonicalizeToLexicon(name, lexicon) {
  const key = normSubject(name)
  if (!key) return name
  const exact = lexicon.find(l => normSubject(l) === key)
  if (exact) return exact
  const startsWithToken = lexicon.filter(l => normSubject(l).startsWith(key + ' '))
  if (startsWithToken.length === 1) return startsWithToken[0]
  const tokenStartsWith = lexicon.filter(l => key.startsWith(normSubject(l) + ' '))
  if (tokenStartsWith.length === 1) return tokenStartsWith[0]
  return name
}

// Which lexicon names appear in `text` (whole-name, boundary-guarded so "Codex"
// doesn't match inside another word). Longer names are matched and removed first, so
// "Grok" is not found inside "Grok Build (Cursor)". Lexicon order, de-duplicated.
function subjectsInText(text, lexicon) {
  const found = new Set()
  let rest = text
  for (const name of [...lexicon].sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`(?<![\\w])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w])`, 'gi')
    const next = rest.replace(re, '\n')
    if (next !== rest) { found.add(normSubject(name)); rest = next }
  }
  return lexicon.filter(name => found.delete(normSubject(name)))
}

// Subjects of the Summary "High incident count" bullet — the proven recurrence.
// Matches the bullet by its bold label (hand-authored "High incident count…" or the
// auto-draft's "Most incidents"), then pulls each service name that precedes a `(`
// stat group ("Mistral API (155 incidents…) and Together AI (133…)"). Each name is
// canonicalized to the report's own lexicon so "Mistral" and "Mistral API" fold together
// across months (the false-negative this feature exists to prevent).
function highIncidentBulletSubjects(summaryTxt, lexicon) {
  const bulletRe = /^[-*]\s*\*\*(?:high incident|most incidents)[^*]*\*\*:?\s*(.+)$/im
  const m = summaryTxt.match(bulletRe)
  if (!m) return []
  const out = []
  const seen = new Set()
  for (const nm of m[1].matchAll(/([A-Z][A-Za-z0-9.&()/-]*(?:\s+[A-Z0-9][A-Za-z0-9.&()/-]*)*)(\s*\([^()]*\))?\s*\(/g)) {
    const withParen = nm[2] && lexicon.find(l => normSubject(l) === normSubject(nm[1] + nm[2]))
    const name = withParen || canonicalizeToLexicon(nm[1].trim(), lexicon)
    const key = normSubject(name)
    if (name && !seen.has(key)) { seen.add(key); out.push(name) }
  }
  return out
}

// Subjects of the Summary "Watch out" bullet (#61). Sibling to highIncidentBulletSubjects: the other
// EDITORIAL concern bullet, and the one whose repeats went unflagged — the Anthropic trio was named
// in it three months running (2026-04, -05, -06; leading it in -06) and neither gate saw it. A human
// reviewer caught it.
//
// Deliberately NOT the `Name (` stat-group scan highIncidentBulletSubjects uses. That bullet is
// formulaic ("Mistral API (155 incidents…)"); "Watch out" is free prose, so the same scan pulls
// any capitalized word before a paren — "…all landed Fair (63–65)" would yield a service called
// "Fair", since canonicalizeToLexicon returns unknown names unchanged. Filtering to the report's
// own lexicon (as keyInsightSubjects does) is precise regardless of sentence shape.
//
// Scoped to the ONE bullet, not the whole Summary (see RECURRENCE_SLOTS for which bullets and why).
//
// The Score-table lexicon ALONE is not enough here, and the miss is the exact case this exists for.
// The bullet names its subject editorially, and a group noun need not spell its members out:
//   2026-05: "…and the Anthropic stack — Claude API / claude.ai / Claude Code all landed Fair"
//   2026-06: "the Anthropic stack stayed Fair (66–69)."          ← no member is named at all
// A lexicon-only scan yields the trio for May and NOTHING for June, so the very recurrence that
// motivated this issue still would not flag. Hence the group aliases below.
//
// A group EXPANDS to its members rather than standing as a subject of its own, because the spellings
// are one narrative subject — the same reason #54 folds "Mistral" into "Mistral API". 2026-04 names
// the trio outright while 2026-06 names only the group; as distinct subjects those two months never
// match each other, so a repeat phrased differently month to month stays invisible however it is read.
//
// Expansion only has to fire when the group arrives WITHOUT its members, since a bullet that names
// them is already covered by the lexicon filter. What THIS bullet actually shows across four months:
//   2026-06  "the Anthropic stack stayed Fair (66–69)."                group only    → must expand
//   2026-05  "the Anthropic stack — Claude API / claude.ai / …"        group+members → lexicon has them
//   2026-04  "Anthropic per-model counts (Claude API 40 + claude.ai…"  members named → lexicon has them
//            (its group noun is not alias-matched, and does not need to be — the members are right there)
//   2026-03  Watch out names GitHub Copilot alone                      no group noun → nothing to expand
//
// So `stack` is the only member-less wording this slot has ever seen. `services` is a deliberate
// HEDGE, and — stated plainly, because the distinction matters to anyone pruning this pattern — it is
// NOT attested in this bullet: it appears in 2026-03's sibling High-incident bullet ("Anthropic
// services — counts inflated…"). It is kept because the vocabulary for this one group demonstrably
// drifts between bullets and months, and a wording the slot has not seen yet is exactly how the #61
// false negative returns. That is a bet on observed drift, not evidence from the slot itself.
//
// It stays NARROW for the same reason it exists: bare "Anthropic" is ordinary prose in these reports
// ("Anthropic posts a separate incident per model", 2026-06), so matching it would expand the trio
// into bullets that merely mention the vendor — a permanent false positive.
const SUBJECT_GROUP_ALIASES = [
  { re: /\bAnthropic\s+(?:stack|services)\b/i, members: ['Claude API', 'claude.ai', 'Claude Code'] },
]

function watchOutBulletSubjects(summaryTxt, lexicon) {
  const bulletRe = /^[-*]\s*\*\*watch out[^*]*\*\*:?\s*(.+)$/im
  const m = summaryTxt.match(bulletRe)
  if (!m) return []
  const text = m[1]
  const out = subjectsInText(text, lexicon)
  const seen = new Set(out.map(normSubject))
  for (const { re, members } of SUBJECT_GROUP_ALIASES) {
    if (!re.test(text)) continue // no group noun → expand nothing (2026-03's bullet names Copilot alone)
    for (const member of members) {
      // Exact match against the document's OWN Score table — a member off that month's roster is
      // dropped, never invented from the alias.
      const canon = lexicon.find(l => normSubject(l) === normSubject(member))
      if (!canon || seen.has(normSubject(canon))) continue
      seen.add(normSubject(canon))
      out.push(canon)
    }
  }
  return out
}

// Key Insight subjects = services named in the section's BOLD-LEAD bullets (`- **…**: …`)
// ONLY, not its prose — the bold-lead bullets ARE the recurring framings. Scanning the full
// ~200-line section pulls every incidentally-mentioned service (noisy flags); requiring the
// literal word "Pattern" is too strict (real months use free-form labels like "Single-month
// deltas…" / "…two months running"), so we scope to any bold-lead bullet then filter to the
// report's own lexicon — precision without depending on a label convention.
function keyInsightSubjects(keyInsightTxt, lexicon) {
  const boldBullets = (keyInsightTxt.match(/^[-*]\s*\*\*[^\n]*$/gim) || []).join('\n')
  return boldBullets ? subjectsInText(boldBullets, lexicon) : []
}

// Service subjects named on `**Affected**:` lines in the Notable Incidents section.
// "(also Claude Code, claude.ai)" is expanded to its service list; a trailing
// parenthetical is dropped unless it is part of a lexicon name; what follows " — " is
// scope. Results are filtered to the report's own service lexicon so incident-description
// noise ("newly-created keys") never leaks in as a subject.
function affectedSubjects(notableTxt, lexicon) {
  const known = new Map(lexicon.map(n => [normSubject(n), n]))
  const out = []
  const seen = new Set()
  for (const m of notableTxt.matchAll(/^\s*\*\*Affected:?\*\*:?\s*(.+)$/gim)) {
    const named = m[1].split(/\s+—\s+(?![^()]*\))/)[0]
    const expanded = named.replace(/\(also\s+((?:[^()]|\([^()]*\))*)\)/gi, ', $1')
    for (let part of expanded.split(/\s*(?:&|,|\band\b)(?![^()]*\))\s*/i)) {
      while (!known.has(normSubject(part)) && /\([^()]*\)\s*$/.test(part)) part = part.replace(/\([^()]*\)\s*$/, '')
      const canon = known.get(normSubject(part))
      if (canon && !seen.has(normSubject(canon))) { seen.add(normSubject(canon)); out.push(canon) }
    }
  }
  return out
}

// PURE. Extract the subject services of each tracked narrative slot from a prior
// month's published index.md. Never throws — an absent/odd section yields []. The
// lexicon is derived from the same document's Score table (self-contained).
function extractNarrativeSubjects(indexMd) {
  const md = String(indexMd || '')
  const lexicon = serviceNameLexicon(md)
  return {
    summary: highIncidentBulletSubjects(sectionText(md, 'Summary'), lexicon),
    summaryWatchOut: watchOutBulletSubjects(sectionText(md, 'Summary'), lexicon),
    keyInsight: keyInsightSubjects(sectionText(md, 'Key Insight'), lexicon),
    notable: affectedSubjects(sectionText(md, 'Notable Incidents'), lexicon),
  }
}

// PURE. Flag each current-month subject that also filled the SAME slot in ≥ `min` of
// the (up to `window`) prior months.
//   currentSubjectsBySlot: { slot -> [name] }
//   priorMonths:           [{ month, subjects: { slot -> [name] } }]
// Returns [{ service, slot, monthsSeen: [YYYY-MM,…] }], one per (service, slot).
function detectRecurrence(currentSubjectsBySlot, priorMonths, opts = {}) {
  const { window = RECURRENCE_WINDOW, min = RECURRENCE_MIN } = opts
  const recent = (priorMonths || []).slice(0, window)
  const flags = []
  for (const slot of RECURRENCE_SLOTS) {
    const current = currentSubjectsBySlot?.[slot] || []
    const emitted = new Set()
    for (const svc of current) {
      const key = subjectKey(svc)
      if (!key || emitted.has(key)) continue
      emitted.add(key)
      const monthsSeen = recent
        .filter(pm => (pm.subjects?.[slot] || []).some(n => subjectKey(n) === key))
        .map(pm => pm.month)
      if (monthsSeen.length >= min) flags.push({ service: svc, slot, monthsSeen })
    }
  }
  return flags
}

// ── Recurrence I/O wrappers ──────────────────────────────────────────

// Read the last `window` published months' narrative subjects. Graceful: a month
// with no `index.md` (or an unreadable one) is skipped, matching the charts
// prior-month contract (a partial history degrades, never throws).
function loadPriorNarrative(month, opts = {}) {
  const { rootDir = OUT_DIR_ROOT, window = RECURRENCE_WINDOW } = opts
  const prior = []
  for (const pm of charts.monthsBefore(month, window)) {
    let md
    try {
      md = fs.readFileSync(path.join(rootDir, pm, 'index.md'), 'utf-8')
    } catch {
      continue // month never published / unreadable → skip
    }
    try {
      prior.push({ month: pm, subjects: extractNarrativeSubjects(md) })
    } catch (err) {
      console.warn(`[generate-report] recurrence: could not parse ${pm}/index.md — skipping (${err instanceof Error ? err.message : err})`)
    }
  }
  return prior
}

// Month-over-month incident-count deltas, keyed by service display name. Feeds both the RECURRENCE block's
// "133 → 85" hint and the auto-draft's MoM-framed "Most incidents" bullet (#54 bonus).
function buildMomIncidentDeltas(archive, meta, month, opts = {}) {
  const { dataDir = path.join(__dirname, '..', '_data') } = opts
  const map = {}
  const prevMonth = charts.monthsBefore(month, 1)[0]
  const prev = charts.readDataArchive(prevMonth, dataDir)
  // `month` matters even though only `incidents` is read here: without it `isRecentlyAdded` sees an
  // undefined period and every mid-month-added service is silently marked rankable (8 of 38 rows on
  // 2026-06). Harmless while this destructures one key, silently wrong the moment it destructures
  // another — so pass it rather than rely on that.
  const { incidents } = archiveToAnalysisRows(archive, meta, month)
  for (const r of incidents) {
    const curr = parseInt(r.Incidents, 10)
    if (Number.isNaN(curr)) continue
    const id = charts.nameToId(r.Service, meta)
    const p = prevIncidentsOf(id, prev, prevMonth)
    if (typeof p !== 'number') continue
    map[r.Service] = { curr, prev: p }
  }
  return map
}

// Current-month likely narrative subjects per slot, derived from the archive data
// already computed for the report — top incident-count services (drive the Summary
// bullet + Key Insight Pattern-1), the slowest-recovery service (Pattern-2), and the
// Notable Movers (Key Insight turnaround + Notable Incidents). Best-effort: a trend
// gap (fewer than 2 months of _data) just drops the movers.
function computeCurrentSubjects(archive, meta, month, opts = {}) {
  const { dataDir = path.join(__dirname, '..', '_data') } = opts
  const { scores, incidents } = archiveToAnalysisRows(archive, meta, month)
  if (scores.length === 0 || incidents.length === 0) return { summary: [], keyInsight: [], notable: [] }
  const a = summary.analyze(scores, incidents)
  const topIncident = [...incidents]
    .filter(r => parseInt(r.Incidents, 10) > 0)
    .sort((x, y) => parseInt(y.Incidents, 10) - parseInt(x.Incidents, 10))
    .slice(0, 2)
    .map(r => r.Service)
  const slowest = a.slowestRecovery?.Service ? [a.slowestRecovery.Service] : []
  let movers = []
  try {
    const cur = charts.toMonthEntry(month, archive)
    const entries = charts.loadTrendEntries(month, cur, { dataDir })
    if (entries.length >= 2) {
      const trend = charts.buildTrendSeries(entries)
      movers = charts.computeNotableMovers(trend, { nameFor: id => serviceName(id, meta) }).map(m => m.name)
    }
  } catch { /* movers are optional context */ }
  const uniq = arr => [...new Set(arr.filter(Boolean))]
  return {
    summary: uniq(topIncident),
    keyInsight: uniq([...topIncident, ...slowest, ...movers]),
    notable: uniq([...topIncident, ...movers]),
  }
}

// Render the RECURRENCE CHECK block for the flags (or '' when none). Behind the same
// delete-before-merge fence as AUTO-DRAFT so #55's lint + the "no fence in output"
// sanity check catch a leak. `priorCount` = months actually available (the /N).
function buildRecurrenceBlock(flags, opts = {}) {
  if (!flags || flags.length === 0) return ''
  const { currentMonth = '', priorCount = RECURRENCE_WINDOW, momByService = {} } = opts
  const lines = [
    RECURRENCE_OPEN_MARKER,
    '_Narrative repeated vs prior months — lead with the month-over-month change or a fresh lens, then delete this block._',
    '',
  ]
  for (const f of flags) {
    const label = RECURRENCE_SLOT_LABEL[f.slot] || f.slot
    const priors = f.monthsSeen.join(', ')
    const nMonths = Math.max(priorCount, f.monthsSeen.length)
    const thisMonth = currentMonth ? ` + this month (${currentMonth})` : ''
    const mom = momByService[f.service]
    const momHint = mom && typeof mom.prev === 'number' && typeof mom.curr === 'number'
      ? ` (last month ${mom.prev} → this month ${mom.curr})`
      : ''
    lines.push(`- ⚠️ **${f.service}** — led ${label} in ${f.monthsSeen.length} of the last ${nMonths} published month${nMonths === 1 ? '' : 's'} (${priors})${thisMonth}.${momHint} → Reframe around the change or pick a fresh lens.`)
  }
  lines.push('', RECURRENCE_CLOSE_MARKER)
  return lines.join('\n')
}

// aiwatch-reports#194 — a Score change's reason must be the component that moved, read from both
// months' `monthlyScoreBreakdown`. Each component's change is put on the Score's own scale, the same
// way formatPointsLost scales a loss. When the two months score different components (uptime gained
// or lost) or only one carries the short-probe penalty, the scales differ and no per-component change is given.
function scoreComponentChanges(prevBd, currBd) {
  if (!prevBd || !currBd) return { comparable: false, reason: 'missing', changes: [] }
  const presentKeys = bd => SCORE_COMPONENTS.filter(([key]) => typeof bd[key] === 'number').map(([key]) => key)
  const factorOf = bd => (bd.responsivenessStatus === 'insufficient' ? SHORT_PROBE_FACTOR : 1)
  const prevKeys = presentKeys(prevBd)
  if (prevKeys.join() !== presentKeys(currBd).join()) return { comparable: false, reason: 'components', changes: [] }
  if (factorOf(prevBd) !== factorOf(currBd)) return { comparable: false, reason: 'probe', changes: [] }
  const present = SCORE_COMPONENTS.filter(([key]) => prevKeys.includes(key))
  const scale = (100 / present.reduce((sum, [, , max]) => sum + max, 0)) * factorOf(currBd)
  const changes = present
    .map(([key, label]) => ({ key, label, delta: (currBd[key] - prevBd[key]) * scale }))
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
  return { comparable: true, changes }
}

const SCORE_CHANGE_OPEN_MARKER = '<!-- BEGIN SCORE CHANGE CHECK — name the component that moved when you give a reason for a Score change, then DELETE this entire block before merge -->'
const SCORE_CHANGE_CLOSE_MARKER = '<!-- END SCORE CHANGE CHECK -->'

const NOT_COMPARABLE_REASON = {
  components: 'the two months score different components',
  probe: 'only one month carries the short-probe penalty',
  missing: 'a month has no archived breakdown',
}

function fmtComponentDelta(d) {
  const r = Math.round(d * 10) / 10
  return r === 0 ? '±0' : `${r > 0 ? '+' : '−'}${Math.abs(r).toFixed(1)}`
}

function buildScoreChangeBlock(archive, prevArchive, meta, month) {
  if (!archive?.services || !prevArchive?.services) return ''
  const prevMonth = charts.monthsBefore(month, 1)[0]
  if (typeof prevArchive.daysCollected === 'number' && prevArchive.daysCollected < charts.daysInMonthOf(prevMonth)) return ''
  const exclude = new Set([...charts.buildMoverExclude(archive.services, month), ...charts.buildMoverExclude(prevArchive.services, prevMonth)])
  const rows = []
  for (const [id, s] of Object.entries(archive.services)) {
    if (exclude.has(id)) continue
    const p = prevArchive.services[id]
    if (!p || typeof s.monthlyScore !== 'number' || typeof p.monthlyScore !== 'number') continue
    const scoreDelta = s.monthlyScore - p.monthlyScore
    if (scoreDelta === 0) continue
    const c = scoreComponentChanges(p.monthlyScoreBreakdown, s.monthlyScoreBreakdown)
    rows.push({ name: meta[id]?.name || id, prev: p.monthlyScore, curr: s.monthlyScore, scoreDelta, c })
  }
  if (rows.length === 0) return ''
  rows.sort((a, b) => Math.abs(b.scoreDelta) - Math.abs(a.scoreDelta))
  const lines = [
    SCORE_CHANGE_OPEN_MARKER,
    '_Score change by component vs last month, largest first. A figure written beside a Score change reads as its reason: it must sit on the component that moved most._',
    '',
  ]
  for (const r of rows) {
    const head = `- **${r.name}** ${r.prev} → ${r.curr} (${r.scoreDelta > 0 ? '+' : '−'}${Math.abs(r.scoreDelta)})`
    lines.push(r.c.comparable
      ? `${head}: ${r.c.changes.map(x => `${x.label} ${fmtComponentDelta(x.delta)}`).join(', ')}`
      : `${head}: not comparable by component — ${NOT_COMPARABLE_REASON[r.c.reason]}`)
  }
  lines.push('', SCORE_CHANGE_CLOSE_MARKER)
  return lines.join('\n')
}

function applyScoreChangeCheck(filled, archive, meta, month, dataDir) {
  const prevArchive = charts.readDataArchive(charts.monthsBefore(month, 1)[0], dataDir)
  return injectScoreChangeCheck(filled, buildScoreChangeBlock(archive, prevArchive, meta, month))
}

function injectScoreChangeCheck(filled, block) {
  if (!block) return filled
  if (filled.includes(SCORE_CHANGE_OPEN_MARKER)) return filled
  return filled.replace(/^## Summary$/m, () => `${block}\n\n## Summary`)
}

// Insert the block directly above `## Summary` (near the top, next to the narrative
// work). Idempotent — a document already carrying the open marker is returned as-is.
function injectRecurrenceCheck(filled, block) {
  if (!block) return filled
  if (filled.includes(RECURRENCE_OPEN_MARKER)) return filled
  // Function replacer — `block` is a literal, so a `$`-sequence in a service name / hint
  // can't be misread as a replacement pattern ($&, $1, …).
  return filled.replace(/^## Summary$/m, () => `${block}\n\n## Summary`)
}

if (require.main === module) {
  main().catch(err => {
    console.error('[generate-report] Fatal:', err instanceof Error ? err.message : err)
    process.exit(1)
  })
}

module.exports = {
  formatPointsLost,
  parseCliMonth,
  fmtPercent,
  fmtMs,
  fmtDurationMin,
  competitionRank,
  buildWhy,
  gradeLabel,
  confidence,
  uptimeSourceLabel,
  buildRankingNote,
  buildServiceBreakdown,
  GROUP_LABELS,
  findUngroupedServices,
  emitBreakdownWarnings,
  projectServiceMeta,
  buildScoreTable,
  buildReaderSummary,
  renderGlanceEn,
  renderGlanceKo,
  injectGlance,
  scoreTier,
  isScoreWithheld,
  buildHeldOutNote,
  isStaleSource,
  isRecentlyAdded,
  buildIncidentTable,
  fmtMoverLine,
  officialUptimeFor,
  publishesNoOfficialUptime,
  findUptimeInconsistencies,
  emitUptimeWarnings,
  buildStaleSourceCaveat,
  buildUptimeTable,
  buildUptimeExclusionNote,
  kramdownAnchor,
  anchorForHeading,
  buildLatencyTable,
  buildBySourceTable,
  buildBySeverityTable,
  buildByServiceTable,
  buildTimelineDetails,
  buildTopFindings,
  buildSecuritySection,
  buildDetectionSection,
  buildPredictionAccuracySection,
  PREDICTION_ACCURACY_MIN_SAMPLE,
  buildComponentReliabilitySection,
  buildResponsivenessSection,
  buildTrendSection,
  crossesScoreMethodCutover,
  fmtLeadMin,
  fmtIso,
  monthName,
  lastDayOfMonth,
  nextMonthName,
  replaceTableBody,
  fillTemplate,
  servicesFromArchive,
  injectAutoDraft,
  archiveToAnalysisRows,
  applyAutoDraft,
  injectNarrativeDraft,
  buildNotableIncidentsDraft,
  buildObservationsDraft,
  SUMMARY_OPEN_MARKER,
  SUMMARY_CLOSE_MARKER,
  NOTABLE_OPEN_MARKER,
  NOTABLE_CLOSE_MARKER,
  OBSERVATIONS_OPEN_MARKER,
  OBSERVATIONS_CLOSE_MARKER,
  // Narrative recurrence check (aiwatch-reports#54) — pure cores reused by #55's lint.
  extractNarrativeSubjects,
  detectRecurrence,
  buildRecurrenceBlock,
  injectRecurrenceCheck,
  scoreComponentChanges,
  buildScoreChangeBlock,
  injectScoreChangeCheck,
  applyScoreChangeCheck,
  SCORE_CHANGE_OPEN_MARKER,
  buildMomIncidentDeltas,
  computeCurrentSubjects,
  loadPriorNarrative,
  RECURRENCE_OPEN_MARKER,
  RECURRENCE_CLOSE_MARKER,
  RECURRENCE_SLOTS,
  RECURRENCE_SLOT_LABEL,
  watchOutBulletSubjects,
}
