# AIWatch Monthly Reports

[![Services monitored](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Faiwatch-worker.p2c2kbf.workers.dev%2Fapi%2Fstatus%2Fcached%3Fseries%3D0&query=%24.services.length&label=services%20monitored&color=3fb950&cacheSeconds=3600)](https://ai-watch.dev)

> Monthly AI service reliability reports covering uptime, incidents, and performance across the AI services [AIWatch](https://ai-watch.dev) monitors.

**Live site**: [ai-watch.dev/reports](https://ai-watch.dev/reports/) (served via Vercel rewrite; legacy `reports.ai-watch.dev` self-redirects to the canonical path — #264)
**Data source**: [ai-watch.dev](https://ai-watch.dev) — Real-time AI service status monitoring

---

## Reports

| Month | Link | Services | Status |
|---|---|---|---|
| March 2026 | [View →](https://ai-watch.dev/reports/2026-03/) | 27 | Published |

---

## What's Inside

Each monthly report includes:

- **At a Glance** — for general readers, at the top of the page: what the report measures and what it does not, and a table per group of the AI apps, coding agents and app builders whose incident feed is current: each one's reported incident count, its own previous month's count and the change, and its longest incident. No Score and no ranking. Generated from the archive, with its Korean version in a collapsible block right under it
- **AIWatch Score Rankings** — Composite reliability score (uptime + incidents + recovery time)
- **3-Month Trend** — Score direction over the trailing 3 months (slope chart), plus **Notable Movers**: the services whose Score, recovery time (MTTR), or total downtime changed most, so a flat Score can't hide a recovery-time regression. Auto-rendered once ≥2 months of archive exist; omitted otherwise. (Uptime is intentionally not trended — see *Methodology*.)
- **Incident Summary** — Total downtime and incident counts per service
- **30-Day Uptime** — computed by AIWatch, never copied from a provider's own displayed percentage; the exact source and method (Official vs Platform) varies by service — see *Methodology* below
- **Notable Incidents** — Top 5 incidents with root cause and impact
- **Observations** — This month's per-service resilience *deltas* (the specific failure mode the month surfaced), each tied to an evergreen pattern in [Resilience Patterns](resilience.md) with a link — the single home for the month's actionable advice. **Not** picks (Recommendations), event description (Notable Incidents), the count caveat (Incident Summary), or the evergreen how-to (Resilience Patterns)

---

## Methodology

- **Services monitored**: each report states its own service count and per-category breakdown for that month
- **Data sources**: Atlassian Statuspage, incident.io, Google Cloud Status, Better Stack, Instatus, AWS Health Dashboard, Azure Status RSS, OnlineOrNot
- **AIWatch Score**: Weighted composite of uptime (40pts), incident affected days (25pts), recovery time (15pts), and probe-based responsiveness (20pts). Services without probe data use 80→100 score redistribution. A service whose status page publishes no uptime records drops the 40-point Uptime component and is rescaled over the remaining three onto the same 0–100 range, so that number is not on the same scale as one built from a measured uptime. Where a month's data records which services those are, they get their **own ranking table**, never a shared rank sequence (aiwatch-reports#106). A service with **neither** uptime **nor** a probe has too little signal, so its Score is withheld and it is not ranked at all.
- **Uptime figures**: computed by AIWatch, not copied from a status page — from the provider's own incident and outage records where available ("Official"), or from the status-page platform's own monitoring history otherwise ("Platform")
- **Incident counts**: Per-component aggregation — some providers (e.g., Anthropic) report per model, so counts may exceed distinct outages
- **API probe**: Direct RTT measurement every 5 minutes to every endpoint AIWatch probes — the current set is on [/methodology](https://ai-watch.dev/methodology#latency) (supplementary monitoring data)
- **3-Month Trend (Notable Movers)**: ranked by the largest single change across **Score / MTTR / total downtime** over the window — incident-feed *measured* metrics. Uptime is deliberately excluded: the archive's `uptime` field mixes per-service sources (status-page group aggregates, estimate/poll-derived figures) so a cross-service uptime delta is misleading (a 3-month official-uptime trend awaits aiwatch#586 + ≥3 months of the clean `officialUptime` field). Direction (🔺/🔻) follows the *headline* metric (the one that ranked the service), not Score; it is bold only when the three move in different directions. Services the Score ranking excludes (no-incident-feed / stale source) are excluded from movers too. The first point is flagged when its month is partial (mid-month onboarding); MTTR/downtime are measured over the months that have incident data.

Full methodology: [ai-watch.dev/methodology#score](https://ai-watch.dev/methodology#score)

---

## Data Preservation

Monthly archive data is stored in two locations:

- **Cloudflare KV**: `archive:monthly:{YYYY-MM}` (permanent, auto-generated on 1st of each month)
- **Git**: `_data/{YYYY-MM}.json` (fetched via `scripts/fetch-archive.sh`)

---

## Generating a Report Draft

New monthly reports are generated from the permanent archive — no live-data fallback, by design. The cron fires on the 1st of the following month at 12:00 UTC (retry 13:00 UTC); after that the draft can be produced either locally or via GitHub Actions.

**Local:**
```bash
node scripts/generate-report.js 2026-04   # writes 2026-04/index.md (incl. the 3-Month Trend section)
node scripts/generate-charts.js 2026-04/index.md   # writes score-chart.svg, uptime-heatmap.svg, trend-chart.svg
node scripts/generate-og.js 2026-04   # writes og.png, the share image (needs Chrome; CHROME_PATH overrides)
```

The trend section + chart read the trailing months from `_data/` (prior months) plus the current report (this month), so they auto-populate once `_data/` holds ≥2 consecutive months; the first one or two reports render without the section. The first fully-comparable 3-month window is **2026-06** (Apr/May/Jun all full months).

**GitHub Actions** (`.github/workflows/generate-report.yml`):
1. Open the workflow's "Run workflow" page
2. Enter the report month (YYYY-MM) or leave empty to default to the previous calendar month
3. The workflow generates the draft + charts and opens a draft PR for review

After generation, fill in the narrative sections (`Summary`, `Recommendations`, `Key Insight`, `Notable Incidents`, `Observations`), flip `published: false` → `true`, set `date` to the publish day, and merge.

**Narrative recurrence check** (aiwatch-reports#54): when a likely narrative subject (a top-incident service, the slowest-recovery service, or a Notable Mover) also filled the **same slot** — the Summary "High incident count" bullet, a Key Insight pattern, or Notable Incidents — in ≥2 of the last 3 published months, the generator injects a `RECURRENCE CHECK` block above `## Summary` (e.g. *"Together AI led the Summary 'High incident count' bullet in 2 of the last 2 published months … (last month 133 → this month 85)"*). It has no memory of prior months otherwise, so the same framing recurred unnoticed (Together AI three months running). **Reframe around the month-over-month change, then delete the block** — it uses the same delete-before-merge fence as AUTO-DRAFT, and a leaked fence hard-fails the pre-publish lint. The auto-drafted "Most incidents" bullet is also MoM-framed by default (`155 incidents … — 97 last month (+58)`).

**Score change check** (aiwatch-reports#194): when the prior month's `_data` exists and covers the full month, the generator injects a `SCORE CHANGE CHECK` block above `## Summary` listing every ranked service whose Score changed, largest change first, with the change on each Score component (or why the two months cannot be compared by component). A reason the narrative gives for a Score change names the component that moved most. Delete the block before merge; it uses the same fence rule as RECURRENCE CHECK.

**Pre-publish recurrence lint** (aiwatch-reports#55): the publish-time enforcement of the same signal. `.github/workflows/lint-recurrence.yml` runs `scripts/lint-recurrence.js` on any PR that changes a `NNNN-NN/index.md`, reusing #54's `extractNarrativeSubjects`/`detectRecurrence` (single source of truth). On a `published: true` report it **fails** if any AUTO-DRAFT / RECURRENCE CHECK / SCORE CHANGE CHECK fence survived (draft scaffolding must never publish) or a `## ` section was left with no content, or a newly added report's `date` is more than a day from the publish day, and **warns** (PR annotation) when a service fills the same narrative slot as the immediately prior month — so a genuine recurrence can proceed after the author acknowledges it, but never *silently*. A `published: false` draft is exempt.

**Korean copy drift check** (aiwatch-reports#115): `node scripts/lint-korean-drift.js NNNN-NN/index.md`, run from the checkout holding the draft. It prints each KO `<details>` slot beside the same slot from the prior three months, so the author can see how those months phrased it before phrasing it again. Advisory — it asserts nothing and exits 0; a month whose KO bullets are markdown rather than `<li><strong>` (2026-03) is reported as skipped rather than silently compared. Nothing else checks the report's Korean wording: `lint-recurrence.js` reads narrative structure, and aiwatch's `lint:korean` scans a fixed list of surfaces in that repo.

**Repeated-figure check** (aiwatch-reports#122): `node scripts/lint-narrative-repeats.js NNNN-NN/index.md`. It lists every figure that appears in three or more of the four narrative sections (Summary, Key Insight, Notable Incidents, Observations), skipping the Korean mirrors. Advisory — it exits 0. It sees only four figure shapes (a duration, a percentage, `N → M`, `N of M`), so a story retold through a single score, a latency or no figure at all is invisible to it, and it cannot tell a deliberate contrast from a duplication.

---

## About AIWatch

AIWatch is an AI service status monitoring dashboard that aggregates real-time status from the major AI services.

- **Live dashboard**: [ai-watch.dev](https://ai-watch.dev)
- **Source code**: [github.com/bentleypark/aiwatch](https://github.com/bentleypark/aiwatch) (AGPL-3.0)

---

*Reports are published at the end of each month. Data may differ from official vendor reports due to monitoring methodology differences.*
