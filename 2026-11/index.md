---
layout: page
title: "November 2026 AI Reliability Report"
description: "Monthly reliability report for 51 AI services including OpenAI, Anthropic Claude, Gemini, Amazon Bedrock, Pinecone, and more. Uptime, incidents, and AIWatch Score rankings."
date: 2026-12-23
image: /assets/2026-11/og.png
published: true
---

> **Source**: [ai-watch.dev](https://ai-watch.dev) — Real-time AI service status monitoring
> **Period**: November 1–30, 2026
> **Published**: {{ page.date | date: "%B %Y" }}
> **Services monitored**: 51 — 16 LLM APIs, 9 inference & infra, 7 coding agents, 7 AI apps, 5 voice & transcription, 3 observability, 2 video, 2 image

<!-- AUTHORING SELF-CHECK — read before writing prose; these are the recurring misses:
     1. CLAIMS BACKED BY DATA, AT THE RIGHT SCOPE. Every superlative/absolute ("the slowest", "the most",
        "worst month", "the only", "never") must be TRUE over the scope you state. Qualify to what the
        measurement supports: p75 is an edge-RTT probe to ONE endpoint, not "the slowest SERVICE"; a
        "worst month" must hold on the metric you mean (Score? downtime?) and beat EVERY peer — check the
        data, a lower-scoring sibling breaks "worst coding agent". Prefer "highest edge-probe RTT among
        probed services" / "most downtime of any coding agent" to a bare superlative. Soften unprovable
        absolutes ("never" -> "rarely").
     2. ONE HOME PER FACT — don't over-emphasise. A specific figure/superlative (e.g. one service's p75)
        belongs in ONE analytical home (its Notable Incident, or the data table), not restated across
        Summary + Notable Incidents + Observations. Weight a factor by its real contribution, not by how
        many times you can repeat it.
     3. ADVISORY != OUTAGE. Before calling something an outage, read the incident TITLE + impact, not just
        its duration. A usage-limits / billing / model-access / policy notice (often impact:minor) is an
        ADVISORY, not downtime — label it so (as the Anthropic entries do). If the archive counted such a
        notice as downtime it inflates the Score drop (a worker-side classification bug, cf. aiwatch#707);
        flag it. A long duration alone does not make an availability incident. -->

## At a Glance

> This report covers incidents that providers posted on their status pages, plus AIWatch's own measurements. It does not measure the quality of a model's answers. Providers split incidents differently, so here each count is compared only with the same service's previous month, not with other services.

**AI apps**

<table class="numeric-table label-first glance-table">
<thead>
<tr><th rowspan="2">Service</th><th colspan="3">Incidents</th><th rowspan="2">Longest incident (duration · start date)</th></tr>
<tr><th>Nov</th><th>Oct</th><th>Change</th></tr>
</thead>
<tbody>
<tr data-service="chatgpt"><td>ChatGPT</td><td>14</td><td>28</td><td>▼ 14</td><td>29h 49m · 12 November</td></tr>
<tr data-service="claudeai"><td>claude.ai</td><td>15</td><td>13</td><td>▲ 2</td><td>164h 35m · 24 November</td></tr>
<tr data-service="deepseekapp"><td>DeepSeek App</td><td>3</td><td>6</td><td>▼ 3</td><td>1h 50m · 3 November</td></tr>
<tr data-service="grok"><td>Grok</td><td>1</td><td>2</td><td>▼ 1</td><td>1h 4m · 10 November</td></tr>
<tr data-service="grokbot"><td>Grok Bot</td><td>7</td><td>19</td><td>▼ 12</td><td>1h 32m · 12 November</td></tr>
<tr data-service="kimiapp"><td>Kimi App</td><td>10</td><td>6</td><td>▲ 4</td><td>1h 21m · 19 November</td></tr>
</tbody>
</table>

**Coding agents**

<table class="numeric-table label-first glance-table">
<thead>
<tr><th rowspan="2">Service</th><th colspan="3">Incidents</th><th rowspan="2">Longest incident (duration · start date)</th></tr>
<tr><th>Nov</th><th>Oct</th><th>Change</th></tr>
</thead>
<tbody>
<tr data-service="claudecode"><td>Claude Code</td><td>8</td><td>12</td><td>▼ 4</td><td>2h 29m · 13 November</td></tr>
<tr data-service="codex"><td>Codex</td><td>4</td><td>7</td><td>▼ 3</td><td>21h 41m · 25 November</td></tr>
<tr data-service="copilot"><td>GitHub Copilot</td><td>10</td><td>3</td><td>▲ 7</td><td>1h 17m · 4 November</td></tr>
<tr data-service="cursor"><td>Grok Build (Cursor)</td><td>8</td><td>24</td><td>▼ 16</td><td>150h 53m · 19 November</td></tr>
<tr data-service="junie"><td>Junie</td><td>0</td><td>0</td><td>no change</td><td>—</td></tr>
<tr data-service="kimicode"><td>Kimi Code</td><td>24</td><td>—</td><td>new</td><td>7h 41m · 1 November</td></tr>
<tr data-service="windsurf"><td>Windsurf (Devin Desktop)</td><td>1</td><td>0</td><td>▲ 1</td><td>1h 40m · 16 November</td></tr>
</tbody>
</table>

**Where to look next**

- Did a tool you use have problems? [Incident Summary](#incident-summary)
- The biggest incidents: [Notable Incidents](#notable-incidents)
- Choosing a service: [Recommendations](#recommendations)

<details>
<summary><strong>At a glance in Korean</strong></summary>
<p>이 리포트는 제공업체가 상태 페이지에 올린 장애와 AIWatch가 직접 측정한 값을 다룹니다. 모델 답변의 품질은 측정하지 않습니다. 제공업체마다 장애를 몇 건으로 세는지가 달라, 여기서는 건수를 다른 서비스가 아니라 같은 서비스의 지난달과만 비교합니다.</p>
<p><strong>AI 앱</strong></p>
<table class="numeric-table label-first glance-table">
<thead>
<tr><th rowspan="2">서비스</th><th colspan="3">장애 건수</th><th rowspan="2">가장 긴 장애 (지속 시간 · 시작일)</th></tr>
<tr><th>11월</th><th>10월</th><th>10월 대비</th></tr>
</thead>
<tbody>
<tr data-service="chatgpt"><td>ChatGPT</td><td>14</td><td>28</td><td>▼ 14</td><td>29시간 49분 · 11월 12일</td></tr>
<tr data-service="claudeai"><td>claude.ai</td><td>15</td><td>13</td><td>▲ 2</td><td>164시간 35분 · 11월 24일</td></tr>
<tr data-service="deepseekapp"><td>DeepSeek App</td><td>3</td><td>6</td><td>▼ 3</td><td>1시간 50분 · 11월 3일</td></tr>
<tr data-service="grok"><td>Grok</td><td>1</td><td>2</td><td>▼ 1</td><td>1시간 4분 · 11월 10일</td></tr>
<tr data-service="grokbot"><td>Grok Bot</td><td>7</td><td>19</td><td>▼ 12</td><td>1시간 32분 · 11월 12일</td></tr>
<tr data-service="kimiapp"><td>Kimi App</td><td>10</td><td>6</td><td>▲ 4</td><td>1시간 21분 · 11월 19일</td></tr>
</tbody>
</table>
<p><strong>코딩 에이전트</strong></p>
<table class="numeric-table label-first glance-table">
<thead>
<tr><th rowspan="2">서비스</th><th colspan="3">장애 건수</th><th rowspan="2">가장 긴 장애 (지속 시간 · 시작일)</th></tr>
<tr><th>11월</th><th>10월</th><th>10월 대비</th></tr>
</thead>
<tbody>
<tr data-service="claudecode"><td>Claude Code</td><td>8</td><td>12</td><td>▼ 4</td><td>2시간 29분 · 11월 13일</td></tr>
<tr data-service="codex"><td>Codex</td><td>4</td><td>7</td><td>▼ 3</td><td>21시간 41분 · 11월 25일</td></tr>
<tr data-service="copilot"><td>GitHub Copilot</td><td>10</td><td>3</td><td>▲ 7</td><td>1시간 17분 · 11월 4일</td></tr>
<tr data-service="cursor"><td>Grok Build (Cursor)</td><td>8</td><td>24</td><td>▼ 16</td><td>150시간 53분 · 11월 19일</td></tr>
<tr data-service="junie"><td>Junie</td><td>0</td><td>0</td><td>변동 없음</td><td>—</td></tr>
<tr data-service="kimicode"><td>Kimi Code</td><td>24</td><td>—</td><td>새로 추가</td><td>7시간 41분 · 11월 1일</td></tr>
<tr data-service="windsurf"><td>Windsurf (Devin Desktop)</td><td>1</td><td>0</td><td>▲ 1</td><td>1시간 40분 · 11월 16일</td></tr>
</tbody>
</table>
<p><strong>더 보기</strong></p>
<ul>
<li>쓰는 도구에 문제가 있었는지: <a href="#incident-summary">Incident Summary</a></li>
<li>큰 장애: <a href="#notable-incidents">Notable Incidents</a></li>
<li>서비스 고르기: <a href="#recommendations">Recommendations</a></li>
</ul>
</details>

## Summary
> Every score in this report is the **AIWatch Score** (0–100): one number combining uptime, incident load, recovery speed and responsiveness. Higher is better. [How it's built →](#aiwatch-score--november-2026-reliability-rankings)

- **Most reliable**: Junie, Excellent 100, with no incidents and 100.00% uptime. Windsurf (Devin Desktop) fell from Excellent 100 to Excellent 94 after 1 incident of 1h 40m. 5 other services in the main ranking are also Excellent.
- **Riskiest this month**: Black Forest Labs (FLUX), Unstable 37, the lowest in the main ranking and the largest fall of any service, from Good 84 — see [Notable Incidents](#notable-incidents) item 1.
- **Status source changes**: ElevenLabs and Helicone, ranked without an uptime figure in October, have one again, and Deepgram has gained one; all three move into the main ranking — see [Status Source Changes](#status-source-changes).
- **Watch out**: Grok Build (Cursor)'s 180h 37m of downtime is mostly 1 entry, filed against one model with no impact level — see [Notable Incidents](#notable-incidents) item 4. Over September–November, Notable Movers marks Grok Build (Cursor) 🔻, yet its Score rose from Degrading 43 in October to Fair 58 in November, mostly on Incidents.

<details>
<summary><strong>Summary in Korean</strong></summary>
<ul>
<li><strong>가장 안정적</strong>: Junie가 장애 없이 업타임 100.00%로 Excellent 100점을 받았습니다. Windsurf (Devin Desktop)는 1시간 40분짜리 장애가 1건 있어 10월 Excellent 100점에서 11월 Excellent 94점으로 내려갔습니다. 이 밖에 메인 순위표에서 5곳이 더 Excellent 등급을 받았습니다.</li>
<li><strong>이번 달 가장 위험</strong>: Black Forest Labs (FLUX)가 Unstable 37점으로 메인 순위표 최하위입니다. 10월에는 Good 84점이었습니다. 하락폭은 모든 서비스 중 가장 큽니다(<a href="#notable-incidents">Notable Incidents</a> 1번 참고).</li>
<li><strong>상태 출처 변경</strong>: 10월에는 ElevenLabs, Helicone, Deepgram의 순위를 업타임 수치 없이 매겼습니다. 이번 달에는 ElevenLabs와 Helicone의 업타임 집계가 재개됐고, Deepgram은 업타임 집계가 새로 시작됐습니다. 세 곳 모두 메인 순위표에 포함됩니다(<a href="#status-source-changes">Status Source Changes</a> 참고).</li>
<li><strong>주의 필요</strong>: Grok Build (Cursor)의 다운타임 180시간 37분 중 대부분은 특정 모델 하나를 다룬 공지 1건에서 나왔습니다. 이 공지에는 영향 수준이 적혀 있지 않습니다(<a href="#notable-incidents">Notable Incidents</a> 4번 참고). 9~11월 석 달 추이를 보는 Notable Movers에서는 Grok Build (Cursor)에 🔻 표시가 붙어 있습니다. 그러나 직전 달과 비교하면 10월 Degrading 43점에서 11월 Fair 58점으로 올랐습니다. 주로 Incidents 지표가 좋아진 덕분입니다.</li>
</ul>
</details>

---

## Recommendations

<table class="recommendations">
<thead>
<tr><th>Use Case</th><th>Recommended</th><th>Why</th></tr>
</thead>
<tbody>
<tr><td><strong>Production-critical</strong></td><td>GroqCloud</td><td>Excellent 91 on 100.00% uptime with no incidents; the 9 points it gives up are on Responsiveness (133 ms p50, CV 0.50). Cohere, last month's pick, and Perplexity follow at Excellent 90, both with no incidents</td></tr>
<tr><td><strong>Low latency / cost</strong></td><td>Cerebras Inference</td><td>Excellent 90 at 118 ms p50 — the lowest p50 of any Good-or-better LLM API in the main ranking — with 2 incidents totalling 2h 36m. Gemini API is faster at 67 ms p50 but publishes no uptime and is ranked separately at Good 84</td></tr>
<tr><td><strong>General purpose</strong></td><td>Mistral API</td><td>Good 83 on 99.90% uptime. OpenAI API is next at Good 82 on 99.93% and Claude API at Good 75 on 99.81%; Gemini API publishes no uptime and is ranked separately at Good 84, with no incidents. All four reach Good this month; in October only Mistral API did</td></tr>
<tr><td><strong>Coding Agents</strong></td><td>Junie</td><td>Excellent 100 — no incidents and 100.00% uptime. Windsurf (Devin Desktop) is next at Excellent 94, and GitHub Copilot at Good 84</td></tr>
<tr><td><strong>Inference / infra</strong></td><td>Modal</td><td>Excellent 93 on 99.99% uptime (Platform) — 6 incidents, 3h 21m in total, longest 2h 5m. fal.ai is an Official alternative at Good 86, with no incidents and 100.00% uptime</td></tr>
<tr><td><strong>Voice / audio</strong></td><td>Fish Audio</td><td>Good 87 on 99.95% uptime (Platform), with 3 reconstructed incidents totalling 1h 58m. AssemblyAI is the Official alternative at Good 81 on 100.00% uptime; Deepgram follows at Good 78</td></tr>
<tr><td><strong>Observability</strong></td><td>Helicone</td><td>Good 86 on 99.99% uptime (Platform), with no incidents; its uptime comes from monitors that started on 28 October. Langfuse is an Official alternative at Good 84, with no incidents and 100.00% uptime</td></tr>
<tr><td><strong>Video</strong></td><td>Luma (Dream Machine)</td><td>Good 84 with no incidents and 100.00% uptime (Platform). Runway is at Fair 73 on 100.00% uptime (Official), with 4 incidents totalling 29h 7m</td></tr>
<tr><td><strong>Image</strong></td><td>Stability AI</td><td>Good 87 — no incidents and 100.00% uptime, at 214 ms p50. Black Forest Labs (FLUX) is at Unstable 37</td></tr>
</tbody>
</table>

---

## Key Insight

36 of 51 services recorded at least 1 incident, for a combined 1484h 44m of downtime, against 660h 28m in October, although the Incident Summary lists fewer entries, 334 against 430.

- **Pattern 1 — Black Forest Labs (FLUX), claude.ai and Grok Build (Cursor) account for 65% of the month's combined 1484h 44m of downtime.** Of those 3 services' 964h 28m combined downtime, 472h 37m is Black Forest Labs (FLUX)'s Europe endpoint, an outage followed by about 16 days marked degraded in [Notable Incidents](#notable-incidents) item 1, and 150h 53m is the single-model entry in item 4. Black Forest Labs (FLUX) fell from Good 84 to Unstable 37, the largest drop of the month, giving up full marks on 3 components: Uptime from 40 to 21.3 (of 40), Incidents from 25 to 9.1 (of 25) and Recovery from 15 to 0 (of 15). claude.ai fell from Good 80 to Fair 62, with the largest drop on Incidents (from 12.5 to 5.3, of 25): its longest entries, listed in [Notable Incidents](#notable-incidents) item 3, each ran for more than a day, so more days carried an incident.
- **Pattern 2 — The 3 services that gained an uptime figure posted 3 of the 4 largest Score gains.** Deepgram rose 28 points, Helicone 25 and ElevenLabs 16, and none of the three had an uptime figure in October; turbopuffer, also +16, ties ElevenLabs for third. The gains are not like-for-like — see [Status Source Changes](#status-source-changes) for the comparison on the same scale.
- **Pattern 3 — Replicate accounted for 20 of the month's 43 RTT degradation signals.** Signals not reflected on the status page at the time of detection were 19 of Replicate's 20, 6 of Gemini API's 6 and 39 of the 43 overall (107 of 145 in October). In 3 of 42 detections, an official incident started on the same service within 24 hours (the one detection whose 24-hour window runs into December is left out; see [RTT Degradation Detection](#rtt-degradation-detection)).

<details>
<summary><strong>Key Insight in Korean</strong></summary>
<p>이번 달 집계한 서비스 51곳 중 36곳에서 장애가 1건 이상 있었습니다. 다운타임은 모두 합쳐 1484시간 44분으로 10월(660시간 28분)보다 늘었지만, 장애 건수는 430건에서 334건으로 줄었습니다.</p>
<ul>
<li><strong>패턴 1 — 이번 달 전체 다운타임 1484시간 44분의 65%가 Black Forest Labs (FLUX), claude.ai, Grok Build (Cursor) 세 곳에서 나왔습니다.</strong> 세 곳의 다운타임 합계 964시간 28분 가운데 472시간 37분은 Black Forest Labs (FLUX)의 유럽 엔드포인트에서 나왔고, 여기에는 장애 뒤 약 16일 동안 저하 상태로 표시된 기간이 포함됩니다(<a href="#notable-incidents">Notable Incidents</a> 1번 참고). 같은 964시간 28분 가운데 150시간 53분은 Grok Build (Cursor)의 특정 모델 하나를 다룬 공지 1건에서 나왔습니다(<a href="#notable-incidents">Notable Incidents</a> 4번 참고). Black Forest Labs (FLUX)는 Good 84점에서 Unstable 37점으로 내려갔습니다. 이번 달 모든 서비스 중 하락폭이 가장 큽니다. 10월에는 Uptime·Incidents·Recovery 세 지표가 모두 만점이었지만 이번 달에는 Uptime 21.3점(40점 만점), Incidents 9.1점(25점 만점), Recovery 0점(15점 만점)으로 떨어졌습니다. claude.ai는 Good 80점에서 Fair 62점으로 떨어졌습니다. 지표 중에서는 Incidents 점수(25점 만점)가 12.5점에서 5.3점으로 가장 많이 깎였습니다. <a href="#notable-incidents">Notable Incidents</a> 3번에 정리한 claude.ai의 긴 장애는 모두 24시간 넘게 이어졌고, 이렇게 여러 날에 걸친 장애 때문에 장애가 있었던 날 수도 늘었습니다.</li>
<li><strong>패턴 2 — 점수가 가장 많이 오른 서비스 4곳 중 3곳은 10월에는 없던 업타임 수치가 이번 달에 생긴 곳입니다.</strong> Deepgram이 28점, Helicone이 25점, ElevenLabs가 16점 올랐습니다. turbopuffer도 16점 올라, 상승폭은 ElevenLabs와 함께 공동 3위입니다. Deepgram, Helicone, ElevenLabs는 10월과 이번 달의 점수 산정 방식이 달라, 상승폭을 그대로 비교하기 어렵습니다. 같은 기준으로 비교한 결과도 있습니다(<a href="#status-source-changes">Status Source Changes</a> 참고).</li>
<li><strong>패턴 3 — 이번 달 RTT 성능 저하 감지 43건 중 20건이 Replicate에서 나왔습니다.</strong> 감지 당시 상태 페이지에 반영되지 않았던 경우는 Replicate가 20건 중 19건, Gemini API가 6건 모두, 전체로는 43건 중 39건이었습니다(10월은 145건 중 107건). 감지 후 24시간이 12월로 넘어가는 1건을 뺀 42건 중, 그 24시간 안에 같은 서비스에서 공식 장애가 시작된 경우는 3건이었습니다(<a href="#rtt-degradation-detection">RTT Degradation Detection</a> 참고).</li>
</ul>
</details>

![Daily Service Status](../assets/2026-11/uptime-heatmap.svg)

---

## 3-Month Trend

AIWatch Score direction over the last 3 months (2026-09 → 2026-11). The lines plot each service's composite Score. **Notable Movers** below are NOT ranked by these lines — a service earns its place, and its order, by the largest change on *any* of three axes (Score, recovery time, or total downtime), which is why one with a small Score move can top the list on a downtime swing the chart cannot show.

![AIWatch Score 3-month trend](../assets/2026-11/trend-chart.svg)

### Notable Movers

*The 5 services whose **Score, recovery time (MTTR), or total downtime** changed most over the window (ranked by the largest single change, not a fixed threshold). 🔺 / 🔻 mark whether the change that ranked each service here improved or worsened. Where the three metrics move in different directions, that change is in **bold** — so a service can show a small Score gain yet land here, and read 🔻, because its downtime regressed.*

- 🔻 **Black Forest Labs (FLUX)** — Score 70 → 84 → 37 (−33) · MTTR 13h 23m → — → 236h 19m (+222h 56m) · downtime 26h 46m → — → 472h 37m (+445h 51m)
- 🔺 **Hugging Face** — Score 66 → 86 → 84 (+18) · MTTR 71h 54m → — → 2h 16m (−69h 38m) · downtime 149h 6m → — → 2h 16m (−146h 50m)
- 🔻 **claude.ai** — Score 78 → 80 → 62 (−16) · MTTR 1h 11m → 1h 14m → 44h 28m (+43h 17m) · downtime 10h 35m → 16h 4m → 311h 14m (+300h 39m)
- 🔻 **Grok Build (Cursor)** — Score 64 → 43 → 58 (−6) · MTTR 1h 22m → 1h 56m → 25h 48m (+24h 26m) · downtime 27h 21m → 40h 30m → 180h 37m (+153h 16m)
- 🔻 **OpenRouter** — Score 78 → 70 → 68 (−10) · MTTR 1h 37m → 9h 31m → 23h 3m (+21h 26m) · downtime 4h 50m → 47h 37m → 23h 3m (+18h 13m)

---


## AIWatch Score — November 2026 Reliability Rankings

**AIWatch Score (0–100)** is designed to answer one question:

> *"Which AI service is safest to rely on in production?"*

Combines four components — Uptime (40%), Incident affected days (25%), Recovery speed (15%), Responsiveness (20%, the p50 RTT + stability figures shown under [Responsiveness Inputs](#responsiveness-inputs-score-component)). The separate [API Response Time — Monthly p75](#api-response-time--monthly-p75) table is a network-latency reference that does *not* feed the Score; full breakdown of weights, fallbacks, and penalties is in [About This Report → AIWatch Score](#about-this-report). [How it's calculated →](https://ai-watch.dev/methodology#score)

*45 of 51 services ranked — 40 in the table below, 5 with no official uptime ranked separately under it. **Azure OpenAI, Grok, Grok Bot are excluded from this ranking** — no official uptime metric and no direct latency probe, so AIWatch can measure only two of the Score's four components and withholds a Score rather than rank on insufficient signal. Incidents are still tracked (see [Incident Summary](#incident-summary)). **Character.AI is excluded from this ranking** — its incident feed is frozen, so the Score would rest on a partial month (see "Stale source" under [Incident Summary](#incident-summary)). **Speechmatics and Kimi Code are excluded from this ranking** — they were added to AIWatch mid-month, so the partial-month Score rests on insufficient coverage; they rejoin once a full month of data accrues.*

| Rank | Service | Score | Grade | Uptime Source | Why |
|---|---|---|---|---|---|
| 1 | Junie | 100 | Excellent | Official | Zero incidents, 100.00% uptime |
| 2 | Windsurf (Devin Desktop) | 94 | Excellent | Official | 1 incident, 1h 40m |
| 3 | Modal | 93 | Excellent | Platform | 6 incidents, avg 37m over 5 |
| 4 | GroqCloud | 91 | Excellent | Official | Zero incidents, 100.00% uptime — lost 9 points on Responsiveness (latency) |
| 5= | Cohere | 90 | Excellent | Official | Zero incidents, 100.00% uptime — lost 10 points on Responsiveness (latency) |
| 5= | Cerebras Inference | 90 | Excellent | Official | 2 incidents, avg 1h 18m |
| 5= | Perplexity | 90 | Excellent | Official | Zero incidents, 100.00% uptime — lost 10 points on Responsiveness (latency) |
| 8 | DeepSeek App | 89 | Good | Official | 3 incidents, avg 1h |
| 9 | Kimi API | 88 | Good | Official | Zero incidents, 99.98% uptime — lost <1 point on Uptime, 12 points on Responsiveness (latency) |
| 10= | Fish Audio | 87 | Good | Platform | 3 incidents |
| 10= | Stability AI | 87 | Good | Official | Zero incidents, 100.00% uptime — lost 13 points on Responsiveness (latency) |
| 12= | fal.ai | 86 | Good | Official | Zero incidents, 100.00% uptime — lost 14 points on Responsiveness (latency) |
| 12= | Voyage AI | 86 | Good | Official | 1 incident |
| 12= | Helicone | 86 | Good | Platform | Zero incidents, 99.99% uptime — lost <1 point on Uptime, 14 points on Responsiveness (latency) |
| 15= | turbopuffer | 85 | Good | Official | Zero incidents, 100.00% uptime — lost 15 points on Responsiveness (latency) |
| 15= | Kimi App | 85 | Good | Official | 10 incidents, fast recovery (avg 20m over 8) |
| 17= | Hugging Face | 84 | Good | Platform | 1 incident, 2h 16m |
| 17= | LangChain (LangSmith) | 84 | Good | Official | 1 incident, 20m |
| 17= | Langfuse | 84 | Good | Official | Zero incidents, 100.00% uptime — lost 16 points on Responsiveness (latency) |
| 17= | Luma (Dream Machine) | 84 | Good | Platform | Zero incidents, 100.00% uptime — lost 16 points on Responsiveness (latency) |
| 17= | GitHub Copilot | 84 | Good | Official | 10 incidents, avg 42m |
| 22 | Mistral API | 83 | Good | Official | 2 incidents, avg 2h 42m over 1 |
| 23= | OpenAI API | 82 | Good | Official | 4 incidents, avg 36m |
| 23= | Together AI | 82 | Good | Platform | 14 incidents |
| 23= | DeepSeek API | 82 | Good | Official | 3 incidents, avg 55m |
| 26 | AssemblyAI | 81 | Good | Official | 2 incidents, avg 58m |
| 27 | Deepgram | 78 | Good | Official | 8 incidents, avg 2h 10m |
| 28 | Jina AI | 77 | Good | Official | 45 incidents, fast recovery (avg 12m over 36) |
| 29 | Claude API | 75 | Good | Official | 9 incidents, avg 53m over 8 |
| 30 | Runway | 73 | Fair | Official | 4 incidents, avg 7h 17m |
| 31= | Pinecone | 72 | Fair | Official | 4 incidents, avg 7h 53m |
| 31= | Claude Code | 72 | Fair | Official | 8 incidents, avg 1h 5m |
| 33 | ElevenLabs | 71 | Fair | Official | 9 incidents, avg 4h 53m over 7 |
| 34= | Fireworks AI | 68 | Fair | Official | 72 incidents, avg 48m over 58 |
| 34= | OpenRouter | 68 | Fair | Official | 4 incidents, avg 23h 3m over 1 |
| 36 | ChatGPT | 65 | Fair | Official | 14 incidents, avg 5h 29m over 13 |
| 37 | Twelve Labs | 64 | Fair | Official | 23 incidents, avg 1h 36m over 20 |
| 38= | claude.ai | 62 | Fair | Official | 15 incidents, avg 44h 28m over 7 |
| 38= | Codex | 62 | Fair | Official | 4 incidents, avg 10h 3m |
| 40 | Black Forest Labs (FLUX) | 37 | Unstable | Official | 3 incidents, avg 236h 19m over 2 |

**No Official Uptime**

*Scored on Incidents + Recovery + Responsiveness only — no official uptime metric, so these Scores are not on the same scale as a Score built from a measured uptime. Ranked separately rather than merged into one shared rank.*

| Rank | Service | Score | Grade | Why |
|---|---|---|---|---|
| 1 | Gemini API | 84 | Good | Zero incidents — lost 16 points on Responsiveness (latency) |
| 2 | Amazon Bedrock | 74 | Fair | Zero incidents — lost 26 points on Responsiveness (latency) |
| 3 | SpaceXSI API | 60 | Fair | 1 incident, 13h 56m |
| 4 | Grok Build (Cursor) | 58 | Fair | 8 incidents, avg 25h 48m over 7 |
| 5 | Replicate | 49 | Degrading | 6 incidents, avg 13h 58m over 5 |

**Grade scale**: Excellent (90+) · Good (75+) · Fair (55+) · Degrading (40+) · Unstable (<40)

<!-- Generate with: node scripts/generate-charts.js 2026-11/index.md -->
![AIWatch Score Rankings](../assets/2026-11/score-chart.svg)

> **Uptime Source column**: Official · Platform · No uptime. Platform figures are not on the same basis as Official — see [About This Report → Uptime Source](#about-this-report).
> <!-- Keep this caption short — full definitions live in the About This Report methodology section to avoid duplicating them here. -->

---

## 30-Day Uptime

Uptime computed by AIWatch — never a copy of the percentage a provider displays on its own page (those use different periods and different definitions of downtime). The exact method differs by source; see [About This Report → Uptime Source](#about-this-report) for what Official vs Platform means. A service can read 100.00% here and still show an incident in the Incident Summary — for example when the incident sat on a component outside this figure's scope, or the status page never marked any component degraded or down while it was open. See [About This Report → Uptime Metrics](#about-this-report). Full method: [ai-watch.dev/methodology](https://ai-watch.dev/methodology#uptime). The narrative-driven sections below (Incident Summary / Notable Incidents / Observations) cover what these numbers mean for vendor selection.

<table class="uptime-cols">
<thead><tr><th>Service</th><th>Uptime</th></tr></thead>
<tbody>
<tr><td>Cohere</td><td>100.00%</td></tr>
<tr><td>GroqCloud</td><td>100.00%</td></tr>
<tr><td>Cerebras Inference</td><td>100.00%</td></tr>
<tr><td>Perplexity</td><td>100.00%</td></tr>
<tr><td>AssemblyAI</td><td>100.00%</td></tr>
<tr><td>fal.ai</td><td>100.00%</td></tr>
<tr><td>turbopuffer</td><td>100.00%</td></tr>
<tr><td>Stability AI</td><td>100.00%</td></tr>
<tr><td>Voyage AI</td><td>100.00%</td></tr>
<tr><td>Langfuse</td><td>100.00%</td></tr>
<tr><td>Runway</td><td>100.00%</td></tr>
<tr><td>Luma (Dream Machine)</td><td>100.00%</td></tr>
<tr><td>Windsurf (Devin Desktop)</td><td>100.00%</td></tr>
<tr><td>Junie</td><td>100.00%</td></tr>
<tr><td>Speechmatics</td><td>100.00%</td></tr>
<tr><td>Deepgram</td><td>99.99%</td></tr>
<tr><td>Modal</td><td>99.99%</td></tr>
<tr><td>Helicone</td><td>99.99%</td></tr>
<tr><td>Kimi API</td><td>99.98%</td></tr>
<tr><td>Hugging Face</td><td>99.98%</td></tr>
<tr><td>GitHub Copilot</td><td>99.97%</td></tr>
<tr><td>Fish Audio</td><td>99.95%</td></tr>
<tr><td>LangChain (LangSmith)</td><td>99.95%</td></tr>
<tr><td>OpenAI API</td><td>99.93%</td></tr>
<tr><td>Mistral API</td><td>99.90%</td></tr>
<tr><td>DeepSeek App</td><td>99.90%</td></tr>
<tr><td>DeepSeek API</td><td>99.89%</td></tr>
<tr><td>Pinecone</td><td>99.86%</td></tr>
<tr><td>Jina AI</td><td>99.83%</td></tr>
<tr><td>Claude API</td><td>99.81%</td></tr>
<tr><td>Kimi App</td><td>99.80%</td></tr>
<tr><td>Together AI</td><td>99.79%</td></tr>
<tr><td>Claude Code</td><td>99.77%</td></tr>
<tr><td>ElevenLabs</td><td>99.60%</td></tr>
<tr><td>claude.ai</td><td>99.28%</td></tr>
<tr><td>Fireworks AI</td><td>99.05%</td></tr>
<tr><td>OpenRouter</td><td>99.03%</td></tr>
<tr><td>Codex</td><td>98.85%</td></tr>
<tr><td>Twelve Labs</td><td>98.70%</td></tr>
<tr><td>ChatGPT</td><td>98.65%</td></tr>
<tr><td>Black Forest Labs (FLUX)</td><td>97.66%</td></tr>
<tr><td>Kimi Code</td><td>94.16%</td></tr>
</tbody>
</table>

*Amazon Bedrock, Azure OpenAI, Character.AI, Gemini API, Grok, Grok Bot, Grok Build (Cursor), Replicate, and SpaceXSI API do not publish a comparable uptime percentage on their status pages — they're excluded from this table for that reason. (SpaceXSI API's [status page](https://status.x.ai) does expose per-endpoint live success rates measured since its monitoring system's last restart, but those numbers are not directly comparable to the figures above.)*

---

## Component Reliability

> AIWatch surfaces a **per-component uptime breakdown** — each multi-surface service's weakest component over the days AIWatch could read its status page, the surface most likely to be your bottleneck that a single service-level uptime number hides. It is a different measurement from the 30-Day Uptime table and **is not a Score input**; see [About This Report → Component Reliability](#about-this-report).

| Service | Weakest Component | Uptime | Components |
|---|---|---|---|
| Black Forest Labs (FLUX) | API Europe (api.eu.bfl.ai) | 46.61% | 16 |
| claude.ai | claude.ai | 66.26% | 2 |
| ChatGPT | Connectors/Apps | 93.32% | 15 |
| Fireworks AI | GLM 5.3  | 96.54% | 29 |
| Twelve Labs | Embed API - Marengo3.0 - Async | 96.96% | 20 |
| Codex | Codex Web | 97.37% | 4 |
| Runway | App | 98.49% | 3 |
| ElevenLabs | Speech to Text | 99.19% | 8 |
| Grok Build (Cursor) | Origin | 99.25% | 8 |
| Pinecone | Index Management | 99.53% | 5 |
| GitHub Copilot | Copilot AI Model Providers | 99.61% | 2 |
| Deepgram | TTS Streaming API | 99.68% | 8 |
| Jina AI | jina-clip-v2 | 99.70% | 15 |
| OpenAI API | Images | 99.75% | 14 |
| Kimi App | Sign In / Sign Up | 99.81% | 11 |
| AssemblyAI | Asynchronous API | 99.82% | 6 |

---

## Responsiveness Inputs (Score Component)

> **This table feeds the Score.** These are the two figures the **Responsiveness** component (20% of
> the AIWatch Score) was computed from this month: each service's median (p50) probe RTT, and the
> combined coefficient of variation (CV) of that RTT — day-to-day movement plus the p95/p50 spread.
> **Lower is better for both**: a fast service still scores poorly here if it is erratic.
>
> Do not confuse it with [API Response Time — Monthly p75](#api-response-time--monthly-p75) further
> down. That table probes the **same endpoints** but its p75 figure is **not part of the Score** —
> it is a network-speed reference only. This one is scored; that one is not.
> [How each figure becomes a sub-score →](https://ai-watch.dev/methodology#score)

| Service | p50 RTT | RTT variation (CV) |
|---|---|---|
| OpenRouter | 27 ms | 1.02 |
| Gemini API | 67 ms | 0.86 |
| Fireworks AI | 70 ms | 0.96 |
| Replicate | 99 ms | 1.42 |
| Cerebras Inference | 118 ms | 0.78 |
| Claude API | 120 ms | 0.73 |
| Claude Code | 120 ms | 0.73 |
| SpaceXSI API | 121 ms | 0.75 |
| Hugging Face | 125 ms | 0.78 |
| Perplexity | 132 ms | 0.69 |
| GroqCloud | 133 ms | 0.50 |
| Codex | 140 ms | 0.69 |
| OpenAI API | 140 ms | 0.69 |
| Mistral API | 153 ms | 0.73 |
| Together AI | 158 ms | 0.49 |
| Cohere | 169 ms | 0.55 |
| ElevenLabs | 174 ms | 0.62 |
| Fish Audio | 206 ms | 0.69 |
| Stability AI | 214 ms | 1.32 |
| Pinecone | 228 ms | 0.53 |
| Kimi API | 243 ms | 0.65 |
| Jina AI | 262 ms | 0.61 |
| Voyage AI | 293 ms | 1.28 |
| LangChain (LangSmith) | 304 ms | 0.56 |
| fal.ai | 305 ms | 0.91 |
| DeepSeek API | 328 ms | 0.21 |
| Runway | 329 ms | 0.74 |
| Black Forest Labs (FLUX) | 387 ms | 0.60 |
| AssemblyAI | 399 ms | 0.76 |
| turbopuffer | 423 ms | 0.87 |
| Grok Build (Cursor) | 482 ms | 0.85 |
| Twelve Labs | 484 ms | 0.60 |
| Amazon Bedrock | 531 ms | 0.92 |
| Luma (Dream Machine) | 534 ms | 0.95 |
| Langfuse | 577 ms | 0.89 |
| Helicone | 629 ms | 0.51 |
| Deepgram | 816 ms | 0.61 |

---


## API Response Time — Monthly p75

These p75 figures are a network-latency reference: direct API-endpoint round-trip time, probed from the Cloudflare Workers edge every 5 minutes — not inference latency. A probe that timed out measured no round trip and is left out of these figures; from October 2026, so is a probe answered with a server error (HTTP 5xx). Lower is better. **This table does not feed the Score** — the Score's Responsiveness component reads the *median* (p50) RTT and its stability instead, shown above under [Responsiveness Inputs](#responsiveness-inputs-score-component). So this table ranks *which service is fastest on the network*, while [AIWatch Score](#aiwatch-score--november-2026-reliability-rankings) ranks *which is safest to rely on*. A service AIWatch does not probe has no row here; that alone does not drop it from the Score ranking.

<!-- Data source: curl https://api.ai-watch.dev/api/probe/history?days=30 -->
<!-- One row per service with an archived avgLatencyMs (the probe set is on /methodology). A service AIWatch does not probe simply has no row here; that alone does not affect its Score. -->
<!-- p95 + Spikes are present in probe:daily:{date} (CLAUDE.md KV schema) but not yet
     surfaced by /api/report. vs-Last-Month additionally requires reading the previous
     month's archive:monthly:* and computing deltas. Re-add the columns once the
     report API carries them — file a tracking issue if not already open. -->

| Rank | Service | p75 (ms) |
|---|---|---|
| 1 | OpenRouter | 39 |
| 2 | Gemini API | 92 |
| 3 | Fireworks AI | 110 |
| 4 | Replicate | 141 |
| 5 | Claude API | 148 |
| 6 | Cerebras Inference | 154 |
| 7 | Perplexity | 160 |
| 8 | Hugging Face | 167 |
| 9 | SpaceXSI API | 172 |
| 10 | GroqCloud | 182 |
| 11 | OpenAI API | 194 |
| 12 | Together AI | 200 |
| 13 | Mistral API | 205 |
| 14 | Cohere | 212 |
| 15 | ElevenLabs | 232 |
| 16 | Fish Audio | 279 |
| 17 | Pinecone | 282 |
| 18 | Kimi API | 299 |
| 19 | Jina AI | 341 |
| 20 | Stability AI | 342 |
| 21 | DeepSeek API | 362 |
| 22 | LangChain (LangSmith) | 390 |
| 23 | Character.AI | 422 |
| 24 | Voyage AI | 424 |
| 25 | fal.ai | 435 |
| 26 | Runway | 436 |
| 27 | Black Forest Labs (FLUX) | 512 |
| 28 | AssemblyAI | 610 |
| 29 | turbopuffer | 631 |
| 30 | Grok Build (Cursor) | 654 |
| 31 | Speechmatics | 661 |
| 32 | Amazon Bedrock | 676 |
| 33 | Luma (Dream Machine) | 679 |
| 34 | Twelve Labs | 714 |
| 35 | Langfuse | 776 |
| 36 | Kimi Code | 867 |
| 37 | Helicone | 911 |
| 38 | Deepgram | 1038 |


---

## Detection & RTT Degradation

### RTT Degradation Detection

AIWatch's direct RTT probes flagged **43** RTT degradation signals this month, of which **39** were **not reflected on the providers' official status pages at the time of detection**.

| Service | RTT Degradations | Not on Status Page |
|---|---|---|
| Replicate | 20 | 19 |
| Gemini API | 6 | 6 |
| Fish Audio | 3 | 3 |
| Deepgram | 2 | 2 |
| OpenRouter | 2 | 2 |
| ElevenLabs | 2 | 0 |
| Luma (Dream Machine) | 1 | 1 |
| Fireworks AI | 1 | 0 |
| Kimi API | 1 | 1 |
| Langfuse | 1 | 1 |
| LangChain (LangSmith) | 1 | 1 |
| Stability AI | 1 | 1 |
| Voyage AI | 1 | 1 |
| Mistral API | 1 | 1 |

**Followed by a new official incident on the same service**, by time since the first spike:

| Within | All Detections | Not on Status Page |
|---|---|---|
| 1 hour | 1 of 43 (2%) | 1 of 39 (3%) |
| 6 hours | 1 of 43 (2%) | 1 of 39 (3%) |
| 24 hours | 3 of 42 (7%) | 2 of 38 (5%) |

Only detections whose whole window falls inside the month are counted here, so the denominators can be smaller than the totals above.

> A detection is a signal, not a confirmed outage — what is counted: [How AIWatch Works → Detection](https://ai-watch.dev/methodology#detection).

---


## AI Prediction Accuracy

When an incident opens, AIWatch's AI publishes an estimated recovery window. **105** of those estimates could be scored against the incident's actual recovery in November. Median absolute error: **34m**.

| Metric | Value |
|---|---|
| Estimates scored | 105 |
| Median absolute error | 34m |
| Recovered within ½× to 1× the estimate | 30 (29%) |
| Recovered in under half the estimate | 42 (40%) |
| Took longer than the estimate | 33 (31%) |

> **How this is scored**: the estimate is the upper bound of the recovery window AIWatch published for that incident, and the error is the gap between that bound and the actual recovery. The three outcome rows add up to the estimates scored. One provider incident affecting several services is scored once. Not every incident carries an estimate, so this is a sample of the month's incidents — it is not comparable to the incident counts elsewhere in this report.

**Against past recovery times.** Would a simpler rule have done as well? For **78** of these incidents the service had enough earlier recorded incidents to estimate from how long they took. The same incidents, scored against each estimate:

| Estimate | Within ½× to 1× | Under ½× | Took longer | Median absolute error |
|---|---|---|---|---|
| AIWatch AI estimate | 21 | 34 | 23 | 41m |
| Past median recovery | 19 | 26 | 33 | 25m |
| Past 80th-percentile recovery | 9 | 54 | 15 | 1h 13m |

Recovered within ½× to 1× the estimate: **21** of 78 for the AI estimate, 19 for the past median, 9 for the past 80th percentile. Took longer than the estimate: 23, 33 and 15.

> The AI estimate is made after an incident opens, sometimes hours in; the past-recovery figures use only incidents that had ended before it started. That difference is not adjusted for.

---


## Status Source Changes

In October, ElevenLabs and Helicone lost the uptime figure AIWatch computes, because each had moved to a status page or set of monitors whose history was too short to stand as a month's uptime, and they were ranked in the No Official Uptime table. Both histories now run past 30 days — ElevenLabs' new incident.io page from 16 October and Helicone's new Better Stack monitors from 28 October — so each has an uptime figure again this month: 99.60% (Official) for ElevenLabs and 99.99% (Platform) for Helicone. Deepgram was also ranked without uptime in October; this month it has one, 99.99% (Official).

All three are therefore ranked in the main table of the [rankings](#aiwatch-score--november-2026-reliability-rankings), with the Uptime component in their Score. Scored without uptime, as October was, November would read as follows. Those figures are derived from the published component scores, so they can be off by a point.

| Service | October published | November without uptime | November published | November Uptime (of 40) | November Incidents (of 25) | November Recovery (of 15) | November Responsiveness (of 20) |
|---|---|---|---|---|---|---|---|
| ElevenLabs | 55 | 58 | 71 | 36.8 | 15.9 | 9.3 | 9.4 |
| Helicone | 61 | 76 | 86 | 39.9 | 25 | 15 | 5.7 |
| Deepgram | 50 | 63 | 78 | 39.9 | 19.5 | 14 | 4.3 |

On that basis ElevenLabs is within 3 points of October, so most of its rise from Fair 55 to Fair 71 is the change of scale. Helicone (+15) and Deepgram (+13) also rose on the same scale: Helicone's Incidents component went from 18 to 25 with no incident filed this month, and Deepgram's Incidents and Recovery both rose.

Grok Build (Cursor) stays in the No Official Uptime table, as it did in October, so its Score is on the same scale as last month's.

---

## Incident Summary

> **Reading the count column**: The count is how many incidents a provider published for that service. Granularity differs — Anthropic posts a separate incident per model ("Elevated errors for Claude Opus 4.7"), and Together AI's status page tracks each model as its own component — so both show higher totals than providers that post one incident per event. Higher count ≠ lower reliability; adjust for granularity before comparing across providers. A Platform-source service can also carry **reconstructed** entries, counted one per (component, downtime day) instead of one per event. They count toward Inc and Downtime, but carry no recovery time, so they are left out of the Longest and Avg Resolution columns. A month mixing the two is not continuous with earlier months. Entries that overlap in time form one impact window, and Longest is the longest window. Where Avg Resolution reads "… over N", the average is taken over N impact windows, not over every entry. Full rules: [How AIWatch Works → Incident counting](https://ai-watch.dev/methodology#incidents).
>
> **Longest and Avg Resolution read "—" for Together AI and Fish Audio.** Every entry for these services this month is reconstructed, so none carries a recovery time.
>

<table>
<thead>
<tr><th>Service</th><th>Inc</th><th>Downtime (longest)</th><th class="hide-mobile">Longest</th><th>Avg Resolution</th></tr>
</thead>
<tbody>
<tr><td>Black Forest Labs (FLUX)</td><td>3</td><td>472h 37m (383h 21m)</td><td class="hide-mobile">383h 21m</td><td>236h 19m over 2</td></tr>
<tr><td>claude.ai</td><td>15</td><td>311h 14m (164h 35m)</td><td class="hide-mobile">164h 35m</td><td>44h 28m over 7</td></tr>
<tr><td>Grok Build (Cursor)</td><td>8</td><td>180h 37m (150h 53m)</td><td class="hide-mobile">150h 53m</td><td>25h 48m over 7</td></tr>
<tr><td>ChatGPT</td><td>14</td><td>71h 23m (29h 49m)</td><td class="hide-mobile">29h 49m</td><td>5h 29m over 13</td></tr>
<tr><td>Replicate</td><td>6</td><td>69h 50m (45h 11m)</td><td class="hide-mobile">45h 11m</td><td>13h 58m over 5</td></tr>
<tr><td>Fireworks AI</td><td>72</td><td>46h 47m (20h 6m)</td><td class="hide-mobile">20h 6m</td><td>48m over 58</td></tr>
<tr><td>Codex</td><td>4</td><td>40h 12m (21h 41m)</td><td class="hide-mobile">21h 41m</td><td>10h 3m</td></tr>
<tr><td>ElevenLabs</td><td>9</td><td>34h 13m (23h 47m)</td><td class="hide-mobile">23h 47m</td><td>4h 53m over 7</td></tr>
<tr><td>Twelve Labs</td><td>23</td><td>31h 56m (19h 11m)</td><td class="hide-mobile">19h 11m</td><td>1h 36m over 20</td></tr>
<tr><td>Pinecone</td><td>4</td><td>31h 30m (24h 42m)</td><td class="hide-mobile">24h 42m</td><td>7h 53m</td></tr>
<tr><td>Runway</td><td>4</td><td>29h 7m (15h 5m)</td><td class="hide-mobile">15h 5m</td><td>7h 17m</td></tr>
<tr><td>Together AI</td><td>14</td><td>28h 22m</td><td class="hide-mobile">—</td><td>—</td></tr>
<tr><td>OpenRouter</td><td>4</td><td>23h 3m (23h 3m)</td><td class="hide-mobile">23h 3m</td><td>23h 3m over 1</td></tr>
<tr><td>Deepgram</td><td>8</td><td>17h 20m (6h 33m)</td><td class="hide-mobile">6h 33m</td><td>2h 10m</td></tr>
<tr><td>SpaceXSI API</td><td>1</td><td>13h 56m (13h 56m)</td><td class="hide-mobile">13h 56m</td><td>13h 56m</td></tr>
<tr><td>Kimi Code</td><td>24</td><td>13h 48m (7h 41m)</td><td class="hide-mobile">7h 41m</td><td>1h 15m over 11</td></tr>
<tr><td>Claude Code</td><td>8</td><td>8h 41m (2h 29m)</td><td class="hide-mobile">2h 29m</td><td>1h 5m</td></tr>
<tr><td>Jina AI</td><td>45</td><td>7h 11m (1h)</td><td class="hide-mobile">1h</td><td>12m over 36</td></tr>
<tr><td>Grok Bot</td><td>7</td><td>7h 10m (1h 32m)</td><td class="hide-mobile">1h 32m</td><td>1h 1m</td></tr>
<tr><td>Claude API</td><td>9</td><td>7h 5m (2h 29m)</td><td class="hide-mobile">2h 29m</td><td>53m over 8</td></tr>
<tr><td>GitHub Copilot</td><td>10</td><td>6h 58m (1h 17m)</td><td class="hide-mobile">1h 17m</td><td>42m</td></tr>
<tr><td>Modal</td><td>6</td><td>3h 21m (2h 5m)</td><td class="hide-mobile">2h 5m</td><td>37m over 5</td></tr>
<tr><td>Speechmatics</td><td>2</td><td>3h 4m (2h 1m)</td><td class="hide-mobile">2h 1m</td><td>1h 32m</td></tr>
<tr><td>DeepSeek App</td><td>3</td><td>2h 59m (1h 50m)</td><td class="hide-mobile">1h 50m</td><td>1h</td></tr>
<tr><td>DeepSeek API</td><td>3</td><td>2h 46m (1h 50m)</td><td class="hide-mobile">1h 50m</td><td>55m</td></tr>
<tr><td>Mistral API</td><td>2</td><td>2h 42m (2h 42m)</td><td class="hide-mobile">2h 42m</td><td>2h 42m over 1</td></tr>
<tr><td>Kimi App</td><td>10</td><td>2h 40m (1h 21m)</td><td class="hide-mobile">1h 21m</td><td>20m over 8</td></tr>
<tr><td>Cerebras Inference</td><td>2</td><td>2h 36m (2h 34m)</td><td class="hide-mobile">2h 34m</td><td>1h 18m</td></tr>
<tr><td>OpenAI API</td><td>4</td><td>2h 22m (57m)</td><td class="hide-mobile">57m</td><td>36m</td></tr>
<tr><td>Hugging Face</td><td>1</td><td>2h 16m (2h 16m)</td><td class="hide-mobile">2h 16m</td><td>2h 16m</td></tr>
<tr><td>Fish Audio</td><td>3</td><td>1h 58m</td><td class="hide-mobile">—</td><td>—</td></tr>
<tr><td>AssemblyAI</td><td>2</td><td>1h 56m (1h 16m)</td><td class="hide-mobile">1h 16m</td><td>58m</td></tr>
<tr><td>Windsurf (Devin Desktop)</td><td>1</td><td>1h 40m (1h 40m)</td><td class="hide-mobile">1h 40m</td><td>1h 40m</td></tr>
<tr><td>Grok</td><td>1</td><td>1h 4m (1h 4m)</td><td class="hide-mobile">1h 4m</td><td>1h 4m</td></tr>
<tr><td>LangChain (LangSmith)</td><td>1</td><td>20m (20m)</td><td class="hide-mobile">20m</td><td>20m</td></tr>
<tr><td>Voyage AI</td><td>1</td><td>—</td><td class="hide-mobile">—</td><td>—</td></tr>
</tbody>
</table>

**Zero incidents (14 services):** Gemini API, Amazon Bedrock, Azure OpenAI, Cohere, GroqCloud, Perplexity, Kimi API, fal.ai, turbopuffer, Stability AI, Helicone, Langfuse, Luma (Dream Machine), Junie — confirmed via their status-page incident feeds.

**Stale source (1 service):** Character.AI — AIWatch can no longer read its incident feed, which is frozen at the last reachable fetch. The incident count covers only the window up to that cutoff, not the full month, so treat it as a floor rather than a verified picture. A frozen feed also removes the service from the Score ranking.

---

## Notable Incidents

### 1. Europe endpoint outage, then a reduced model set
**Affected**: Black Forest Labs (FLUX) — Europe (api.eu.bfl.ai)
**Duration**: 89h 16m, then 383h 21m

2 entries against the Europe endpoint make up all of the 472h 37m of downtime counted for Black Forest Labs (FLUX) this month. *"Europe compute outage"* was filed at critical impact on 2 November and ran until 6 November. *"Europe reduced model set"* followed on 9 November at minor impact and closed on 25 November; its notice says a reduced set of models was served in Europe and points users to the global endpoint for the full offering, and for that whole window the status page marked API Europe as degraded performance. That entry's 383h 21m is 81% of Black Forest Labs (FLUX)'s 472h 37m total downtime this month. In Component Reliability, API Europe reads 46.61% while the global API and the US endpoint read 100.00%, a separate measure from the 30-Day Uptime table. A third entry, *"FLUX 3 Video outage"* (2h 56m, 21 November), concerned video-edit requests and is not counted in the downtime total.

### 2. Microsoft 365 connector errors at both claude.ai and ChatGPT
**Affected**: claude.ai and ChatGPT — Microsoft 365 connector
**Duration**: 27h 57m (claude.ai) and 29h 49m (ChatGPT)

Both providers filed an entry titled *"Elevated errors affecting the Microsoft 365 connector"* on 12 November, at 17:52 UTC for claude.ai and 18:29 UTC for ChatGPT. claude.ai's, filed at major impact, says requests to mail, SharePoint, Teams chat and calendar through the connector may fail and new connections may not complete; ChatGPT's, at minor impact, says new connections to Microsoft connectors may be broken and tools are not working as expected. Neither entry names a cause. ChatGPT's is its longest of the month.

### 3. Claude for Microsoft 365 add-in missing for some users
**Affected**: claude.ai — the Claude add-in for Excel, Word and PowerPoint on Mac
**Duration**: 164h 35m

Filed at major impact on 24 November and closed on 30 November, claude.ai's longest entry of the month. It says the add-in disappeared for users signed in to Microsoft Office with a personal Microsoft account; work and school accounts did not appear affected, and Claude's other apps were unaffected. 2 other long entries were also limited to one feature: *"Some users unable to sign up with Apple on the Claude iOS app"* (60h 42m from 14 November) and *"Claude unable to join meetings"*, for Claude Meetings (beta) (59h 5m from 16 November). With the connector entry in item 2, these are the 4 claude.ai entries over 27 hours; its other 11 are each under 3 hours.

### 4. Degraded Gemini 4 Carbon
**Affected**: Grok Build (Cursor) — the Gemini 4 Carbon model
**Duration**: 150h 53m

Filed with no impact level on 19 November and closed on 25 November, as a degradation affecting one model. It is 150h 53m of Grok Build (Cursor)'s 180h 37m total downtime. The entry's updates in the archive do not say how many requests were affected, so its length is how long the entry stayed open, not a measure of how long Grok Build (Cursor) was unavailable. The month's other long entry, *"Origin Webhooks and PR Page Impacted"* (25h 17m, from 30 November), concerned outgoing webhooks and pull-request pages.

### 5. API Document Search Outage
**Affected**: SpaceXSI API — Grok API: Chat (Global, api.x.ai), document search endpoint
**Duration**: 13h 56m

SpaceXSI API's only incident of the month, filed at major impact on 27 November. It says the document search endpoint was down and returning errors, and it was closed at 18:21 UTC. SpaceXSI API fell from Good 76 to Fair 60, most of it on Recovery, which this single 13h 56m entry set.

### 6. Replicate Input Upload Issue
**Affected**: Replicate — input uploads
**Duration**: 45h 11m

Filed at minor impact on 11 November and resolved on 13 November, the longest of Replicate's 6 entries and 45h 11m of its 69h 50m total downtime. The archive holds no update text for it. Another entry, on 13 November, names a Cloudflare issue with the r8.im registry used for Replicate model publishing and builds (9h 57m). Replicate fell from Good 76 to Degrading 49, the lowest in the No Official Uptime table, mostly on Recovery.

---

## Observations

**This month's** per-service resilience deltas — what each service's data *newly* argues for. The evergreen, month-to-month-stable patterns (per-model monitoring, Voice-Agent isolation, key rotation, retry-timeout tuning, failover mechanics) live once in **[Resilience Patterns](../resilience/)** — link there, don't re-explain them. Each bullet ties THIS month's failure mode to the relevant pattern and adds only what's new.

- **If you call Black Forest Labs (FLUX) through its Europe endpoint, keep the global endpoint ready.** Its own notice named the global endpoint as the way to the full offering while Europe served a reduced model set — see [Notable Incidents](#notable-incidents) item 1. Black Forest Labs (FLUX)'s docs describe the Europe endpoint as limited to EU regions, so check whether your data-residency requirements allow the global one.
- **Kimi Code's 24 incidents are not 24 events, and its Score is withheld.** 8 of its entries on 1 November start about an hour apart and all resolve at 12:39 UTC, so they form 1 impact window; the Incident Summary averages the 24 entries over 11 windows. AIWatch began monitoring Kimi Code partway through November, so it stays out of the ranking this month.

---

## Security Alerts

> **Note:** Security alerts captured during the month from OSV.dev (AI SDK package vulnerabilities), Hacker News (security posts mentioning monitored services), and NVD (first-party product CVEs). Section omitted for months without detections.

**Total alerts:** 5

**By source**

| Source | Count |
|---|---|
| NVD | 5 |
{: .numeric-table .label-first}

**By severity**

| Critical | High | Medium | Low |
| --- | --- | --- | --- |
| 1 | 3 | 0 | 0 |
{: .numeric-table}

**Most affected services**

- **Product**: a CVE in the service's own product (NVD)

| Service | Product | Total |
|---|---|---|
| Claude Desktop | 1 | 1 |
| Claude Code | 1 | 1 |
| OpenAI Codex | 1 | 1 |
| Azure OpenAI | 1 | 1 |
| Gemini | 1 | 1 |
{: .numeric-table .label-first}

### Top Findings



#### 1. [CVE-2026-119990: Missing authentication for critical function in Azure OpenAI allows an unauthorized attacker to elevate privileges over a network.](https://nvd.nist.gov/vuln/detail/CVE-2026-119990) · `critical`
- **Source:** NVD
- **Affected:** Azure OpenAI
- **Detected:** 2026-11-10

#### 2. [CVE-2026-93329: A Confused Deputy and Server-Side Request Forgery (SSRF) vulnerability in the /api-proxy endpoint in Google Cloud Gemini Enterprise Agent...](https://nvd.nist.gov/vuln/detail/CVE-2026-93329) · `high`
- **Source:** NVD
- **Affected:** Gemini
- **Detected:** 2026-11-30

#### 3. [CVE-2026-88066: Claude Desktop on Windows could run a git.exe planted in an opened project folder instead of the system one (fixed in 1.8089.0).](https://nvd.nist.gov/vuln/detail/CVE-2026-88066) · `high`
- **Source:** NVD
- **Affected:** Claude Desktop
- **Detected:** 2026-11-03

#### 4. [CVE-2026-88968: Claude Code's Edit tool on macOS could be made to overwrite a file outside the workspace by code running in the Bash sandbox (fixed in 2.1.251).](https://nvd.nist.gov/vuln/detail/CVE-2026-88968) · `high`
- **Source:** NVD
- **Affected:** Claude Code
- **Detected:** 2026-11-03

#### 5. [CVE-2026-110930: Codex Desktop for Windows does not correctly check quotation marks in project paths from Windows Explorer.](https://nvd.nist.gov/vuln/detail/CVE-2026-110930) · `unrated`
- **Source:** NVD
- **Affected:** OpenAI Codex
- **Detected:** 2026-11-05

---


## About This Report

* **Data Sources:** Real-time data is aggregated from official status pages via multiple frameworks, including Atlassian Statuspage, incident.io, Google Cloud Status, Better Stack, Instatus, OnlineOrNot, and RSS feeds (Source: [ai-watch.dev](https://ai-watch.dev)).
* **Monitoring Frequency:** All 51 services are polled every **5 minutes** via Cloudflare Workers. Those with a probeable API endpoint also get a direct response-time (RTT) health-check at the same interval.
* **AIWatch Score (0–100):** Calculated from four components — **Uptime** (40%), **Incident affected days** (25%), **Recovery speed** (15%), and **Responsiveness** (20%). A service with no probe endpoint is scored on the remaining components rescaled to 100, with **no penalty**. A service that has a probe but fewer than 7 days of samples gets that same rescale **plus a 5% penalty** until its probe data matures. Full methodology: [ai-watch.dev/methodology#score](https://ai-watch.dev/methodology#score)
* **Uptime Source:** *Official* = AIWatch computes an uptime figure from the incident and outage records the provider publishes on its status page. *Platform* = a different computation built from the status-page platform's own monitors (Better Stack) rather than incidents the provider declared. *No uptime* = no uptime figure resolved for this row — usually because the status page publishes none, occasionally a figure AIWatch computed but withheld; a service in this tier may still publish incident records, which is what drives the MTTR/downtime figures elsewhere in this report. The exact window and weighting behind each figure varies by status-page platform; full source-by-source method: [ai-watch.dev/methodology](https://ai-watch.dev/methodology#uptime). The Score then drops its 40-point Uptime component and is rescaled over the remaining signals (incidents, recovery, responsiveness), so the result is **not** on the same scale as a Score built from a measured uptime. Where this report knows which services those are, they are **ranked in their own table**, never merged into a single rank sequence. A service with **neither** uptime **nor** a probe has too little signal, so its Score is withheld and it is not ranked at all. The note above the Score table names whichever services that is — the membership is read from the data, not fixed here. A service AIWatch tracked for only part of the month is **excluded from the ranking** rather than labelled — its partial-month Score would rest on insufficient coverage. The label describes the Uptime input, not the Score's rigour.
* **Uptime Metrics:** Every percentage in the 30-Day Uptime table is computed by AIWatch from the outage records the status page publishes — never copied from the figure a provider displays on its own page, and computed by a different method depending on the Uptime Source (see *Uptime Source* above). Its **scope** depends on what the page exposes: a single component for some services, a worst-of across a component set for others, an upstream platform monitor for others still. A service with no resolved uptime figure (see *No uptime* under *Uptime Source* above) doesn't get a row in this table at all. A service's **Incident Summary** count and total downtime are not limited to that same scope, though — an incident on a component outside it still adds to those totals without moving the uptime percentage, which is why the two can diverge sharply for one long incident on a narrower surface. An incident can also add to those totals without moving the uptime percentage when the status page never marks any component degraded or down while it is open.
* **Component Reliability:** A **different measurement** from every other uptime figure in this report — do not compare them. AIWatch polls each service's status page every 5 minutes and, per component, counts a poll as good **only** when that component reads `operational`; `degraded` and `partial outage` both count against it, with no weighting by incident severity (severity is recorded per *service*, not per component). The percentage is that ratio of good polls, over the days AIWatch could read the page. Only components AIWatch surfaces for that service are counted — billing, docs and compliance surfaces are excluded — and a service needs at least two of them to appear at all. The table lists only each service's **weakest** component, and only when it fell below 99.9%: it is a list of where to look, not a ranking of everything.
* **Timezone Standard:** All timestamps are recorded in **UTC**.

**Next report**: December 2026

---

- **Live status** — [ai-watch.dev](https://ai-watch.dev)
- **Slack/Discord alerts** — [ai-watch.dev/#settings](https://ai-watch.dev/#settings)
- **Score methodology** — [ai-watch.dev/methodology#score](https://ai-watch.dev/methodology#score)
- **All reports** — [ai-watch.dev/reports](https://ai-watch.dev/reports/)

---

- *Have feedback or spotted an error?* [Open an issue](https://github.com/bentleypark/aiwatch/issues/new)
- *Want us to track a service?* [Request here](https://github.com/bentleypark/aiwatch/issues/new?template=service_request.md)
