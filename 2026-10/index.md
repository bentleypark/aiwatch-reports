---
layout: page
title: "October 2026 AI Reliability Report"
description: "Monthly reliability report for 49 AI services including OpenAI, Anthropic Claude, Gemini, Amazon Bedrock, Pinecone, and more. Uptime, incidents, and AIWatch Score rankings."
date: 2026-11-09
published: false
---

> **Source**: [ai-watch.dev](https://ai-watch.dev) — Real-time AI service status monitoring
> **Period**: October 1–31, 2026
> **Published**: November 2026
> **Services monitored**: 49 — 16 LLM APIs, 9 inference & infra, 7 AI apps, 6 coding agents, 4 voice & transcription, 3 observability, 2 video, 2 image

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
<tr><th>Oct</th><th>Sep</th><th>Change</th></tr>
</thead>
<tbody>
<tr data-service="chatgpt"><td>ChatGPT</td><td>28</td><td>26</td><td>▲ 2</td><td>19h 7m · 5 October</td></tr>
<tr data-service="claudeai"><td>claude.ai</td><td>13</td><td>9</td><td>▲ 4</td><td>4h 17m · 22 October</td></tr>
<tr data-service="deepseekapp"><td>DeepSeek App</td><td>6</td><td>8</td><td>▼ 2</td><td>4h 53m · 15 October</td></tr>
<tr data-service="grok"><td>Grok</td><td>2</td><td>1</td><td>▲ 1</td><td>1h 4m · 30 October</td></tr>
<tr data-service="grokbot"><td>Grok Bot</td><td>19</td><td>—</td><td>new</td><td>5h 19m · 14 October</td></tr>
<tr data-service="kimiapp"><td>Kimi App</td><td>6</td><td>—</td><td>new</td><td>7m · 1 October</td></tr>
</tbody>
</table>

**Coding agents**

<table class="numeric-table label-first glance-table">
<thead>
<tr><th rowspan="2">Service</th><th colspan="3">Incidents</th><th rowspan="2">Longest incident (duration · start date)</th></tr>
<tr><th>Oct</th><th>Sep</th><th>Change</th></tr>
</thead>
<tbody>
<tr data-service="claudecode"><td>Claude Code</td><td>12</td><td>7</td><td>▲ 5</td><td>3h 47m · 28 October</td></tr>
<tr data-service="codex"><td>Codex</td><td>7</td><td>6</td><td>▲ 1</td><td>8h 27m · 13 October</td></tr>
<tr data-service="cursor"><td>Cursor</td><td>24</td><td>23</td><td>▲ 1</td><td>9h 35m · 29 October</td></tr>
<tr data-service="copilot"><td>GitHub Copilot</td><td>3</td><td>6</td><td>▼ 3</td><td>2h 30m · 29 October</td></tr>
<tr data-service="junie"><td>Junie</td><td>0</td><td>1</td><td>▼ 1</td><td>—</td></tr>
<tr data-service="windsurf"><td>Windsurf (Devin Desktop)</td><td>0</td><td>1</td><td>▼ 1</td><td>—</td></tr>
</tbody>
</table>

**Where to look next**

- Did a tool you use have problems? [Incident Summary](#incident-summary)
- The biggest incidents: [Notable Incidents](#notable-incidents)
- Choosing a service: [Recommendations](#recommendations)

<details>
<summary><strong>At a glance in Korean</strong></summary>
<p>이 리포트는 제공업체가 상태 페이지에 올린 장애와 AIWatch의 직접 측정을 다룹니다. 모델 답변의 품질은 측정하지 않습니다. 제공업체마다 장애를 몇 건으로 세는지가 달라, 여기서는 건수를 다른 서비스와 비교하지 않고 같은 서비스의 지난달 건수와만 비교합니다.</p>
<p><strong>AI 앱</strong></p>
<table class="numeric-table label-first glance-table">
<thead>
<tr><th rowspan="2">서비스</th><th colspan="3">장애 건수</th><th rowspan="2">가장 긴 장애 (지속 시간 · 시작일)</th></tr>
<tr><th>10월</th><th>9월</th><th>9월 대비</th></tr>
</thead>
<tbody>
<tr data-service="chatgpt"><td>ChatGPT</td><td>28</td><td>26</td><td>▲ 2</td><td>19시간 7분 · 10월 5일</td></tr>
<tr data-service="claudeai"><td>claude.ai</td><td>13</td><td>9</td><td>▲ 4</td><td>4시간 17분 · 10월 22일</td></tr>
<tr data-service="deepseekapp"><td>DeepSeek App</td><td>6</td><td>8</td><td>▼ 2</td><td>4시간 53분 · 10월 15일</td></tr>
<tr data-service="grok"><td>Grok</td><td>2</td><td>1</td><td>▲ 1</td><td>1시간 4분 · 10월 30일</td></tr>
<tr data-service="grokbot"><td>Grok Bot</td><td>19</td><td>—</td><td>새로 추가</td><td>5시간 19분 · 10월 14일</td></tr>
<tr data-service="kimiapp"><td>Kimi App</td><td>6</td><td>—</td><td>새로 추가</td><td>7분 · 10월 1일</td></tr>
</tbody>
</table>
<p><strong>코딩 에이전트</strong></p>
<table class="numeric-table label-first glance-table">
<thead>
<tr><th rowspan="2">서비스</th><th colspan="3">장애 건수</th><th rowspan="2">가장 긴 장애 (지속 시간 · 시작일)</th></tr>
<tr><th>10월</th><th>9월</th><th>9월 대비</th></tr>
</thead>
<tbody>
<tr data-service="claudecode"><td>Claude Code</td><td>12</td><td>7</td><td>▲ 5</td><td>3시간 47분 · 10월 28일</td></tr>
<tr data-service="codex"><td>Codex</td><td>7</td><td>6</td><td>▲ 1</td><td>8시간 27분 · 10월 13일</td></tr>
<tr data-service="cursor"><td>Cursor</td><td>24</td><td>23</td><td>▲ 1</td><td>9시간 35분 · 10월 29일</td></tr>
<tr data-service="copilot"><td>GitHub Copilot</td><td>3</td><td>6</td><td>▼ 3</td><td>2시간 30분 · 10월 29일</td></tr>
<tr data-service="junie"><td>Junie</td><td>0</td><td>1</td><td>▼ 1</td><td>—</td></tr>
<tr data-service="windsurf"><td>Windsurf (Devin Desktop)</td><td>0</td><td>1</td><td>▼ 1</td><td>—</td></tr>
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

> Every score in this report is the **AIWatch Score** (0–100): one number combining uptime, incident load, recovery speed and responsiveness. Higher is better. [How it's built →](#aiwatch-score--october-2026-reliability-rankings)

- **Most reliable**: Windsurf (Devin Desktop) held Excellent 100 for a fifth straight month, this time level with Junie, both with no incidents and 100.00% uptime. Modal at Excellent 96 and GitHub Copilot at Excellent 90 are the only other Excellent grades in the rankings.
- **Riskiest this month**: ChatGPT, Fair 58, is the lowest in the main ranking, down from Fair 66, with 28 incidents — see [Notable Incidents](#notable-incidents).
- **High incident count, fast recovery**: Twelve Labs logged 12 incidents that averaged 13m to resolve, 2h 41m in total, and holds Good 77.
- **Status source changes**: Cursor, ElevenLabs and Helicone have no uptime figure for the month, so they moved from the main ranking to the No Official Uptime table and their Scores cannot be read against September's — see [Status Source Changes](#status-source-changes).
- **Watch out**: OpenRouter's downtime rose from 4h 50m to 47h 37m, and 37h 54m of it is 1 minor-impact notice about delayed usage data and budget enforcement — see [Notable Incidents](#notable-incidents) item 4. Its fall from Good 78 to Fair 70 is mostly on Incidents, where more days carried an incident, above all 1 major webhook entry.

<details>
<summary><strong>Summary in Korean</strong></summary>
<ul>
<li><strong>가장 안정적</strong>: Windsurf (Devin Desktop)가 다섯 달 연속 Excellent 100점을 받았고, 이번 달에는 Junie도 Excellent 100점입니다. 두 곳 모두 장애 없이 업타임 100.00%를 기록했습니다. 이 둘 외에 메인 순위표에서 Excellent 등급을 받은 곳은 Excellent 96점인 Modal과 Excellent 90점인 GitHub Copilot뿐입니다.</li>
<li><strong>이번 달 가장 위험</strong>: ChatGPT가 Fair 58점으로 메인 순위표 최하위입니다. 9월 Fair 66점에서 내려갔고, 이번 달 장애는 28건입니다(<a href="#notable-incidents">Notable Incidents</a> 참고).</li>
<li><strong>잦은 장애, 빠른 복구</strong>: Twelve Labs는 장애가 12건 있었지만 평균 13분 만에 복구했고, 다운타임은 모두 합쳐 2시간 41분이었습니다. 점수는 9월과 같은 Good 77점입니다.</li>
<li><strong>상태 출처 변경</strong>: 이번 달에는 Cursor, ElevenLabs, Helicone의 업타임을 집계할 수 없어, 메인 순위표에서 No Official Uptime 표로 옮겼습니다. 이 세 곳의 점수는 9월 점수와 그대로 비교할 수 없습니다(<a href="#status-source-changes">Status Source Changes</a> 참고).</li>
<li><strong>주의 필요</strong>: OpenRouter의 다운타임은 9월 4시간 50분에서 47시간 37분으로 늘었지만, 그중 37시간 54분은 사용량 데이터 반영과 예산 한도 적용이 늦어진다는 minor 공지 1건에서 나왔습니다(<a href="#notable-incidents">Notable Incidents</a> 4번 참고). 점수가 Good 78점에서 Fair 70점으로 내려간 것은 주로 Incidents 지표 때문입니다. 장애가 있었던 날이 늘었고, 특히 major 웹훅 장애 1건이 점수를 가장 많이 끌어내렸습니다.</li>
</ul>
</details>

---

## Recommendations

<table class="recommendations">
<thead>
<tr><th>Use Case</th><th>Recommended</th><th>Why</th></tr>
</thead>
<tbody>
<tr><td><strong>Production-critical</strong></td><td>Cohere API</td><td>Good 88 on 100.00% uptime with no incidents; every point it gives up is on Responsiveness (251 ms p50, CV 0.69). Cerebras Inference is the alternative at Good 87</td></tr>
<tr><td><strong>Low latency / cost</strong></td><td>Mistral API</td><td>Good 82, with 193 ms p50, the lowest of any LLM API graded Good or better, and 3 incidents totalling 3h 7m. GroqCloud is next at 247 ms p50</td></tr>
<tr><td><strong>General purpose</strong></td><td>Mistral API</td><td>Good 82 on 99.96% uptime, the only one of the OpenAI, Anthropic and Mistral APIs to reach Good. Claude API is at Fair 74 and OpenAI API at Fair 71. Gemini API publishes no uptime and is ranked separately at Fair 74</td></tr>
<tr><td><strong>Coding Agents</strong></td><td>Windsurf (Devin Desktop)</td><td>Excellent 100 — no incidents and 100.00% uptime, level with Junie. GitHub Copilot is next at Excellent 90</td></tr>
<tr><td><strong>Inference / infra</strong></td><td>Modal</td><td>Excellent 96 — 6 incidents, 1h 40m in total, longest 34m. fal.ai is the Official alternative at Good 85, with no incidents</td></tr>
<tr><td><strong>Voice / audio</strong></td><td>Fish Audio</td><td>Good 83 on 99.97% uptime (Platform), with 3 reconstructed incidents totalling 1h 42m. AssemblyAI is the Official alternative at Good 76; ElevenLabs and Deepgram have no official uptime this month and are ranked separately</td></tr>
<tr><td><strong>Observability</strong></td><td>Langfuse</td><td>Good 77 on 99.94% uptime, 4 incidents totalling 4h 34m. LangChain (LangSmith) follows at Fair 72; Helicone, last month's pick, has no uptime figure this month and is ranked separately at Fair 61</td></tr>
<tr><td><strong>Video</strong></td><td>Luma (Dream Machine)</td><td>Good 83 with no incidents and 100.00% uptime (Platform), up from Fair 62. Runway, last month's pick, is at Good 75 with 5 incidents</td></tr>
<tr><td><strong>Image</strong></td><td>Stability AI</td><td>Good 84 — no incidents and 100.00% uptime, level with Black Forest Labs (FLUX) and with the lower p50 of the two (704 ms p50 against 988 ms p50)</td></tr>
</tbody>
</table>

---

## Key Insight

34 of 49 services recorded at least 1 incident, for a combined 660h 11m of downtime, against 794h 2m in September.

- **Pattern 1 — Hugging Face, Luma (Dream Machine) and Black Forest Labs (FLUX) rose on a month with no incidents.** Hugging Face went from Fair 66 to Good 86, Luma (Dream Machine) from Fair 62 to Good 83 and Black Forest Labs (FLUX) from Fair 70 to Good 84. In the No Official Uptime table, Replicate, also with no incidents, rose furthest of all, from Degrading 47 to Good 76. For all four, most of the rise is on Recovery, back to full marks after long-running incidents in September. In all, 14 services recorded no incident in October, against 4 in September.
- **Pattern 2 — Deepgram made up half of the month's RTT degradation signals.** Direct RTT probes flagged 145 RTT degradation signals this month, 107 of them not reflected on the providers' own status pages at the time of detection. Deepgram accounted for 73, 72 of them not on its status page. Helicone had the next most signals, at 35 — see [RTT Degradation Detection](#rtt-degradation-detection).

<details>
<summary><strong>Key Insight in Korean</strong></summary>
<p>이번 달 집계한 서비스 49곳 중 34곳에서 장애가 1건 이상 있었고, 다운타임은 모두 합쳐 660시간 11분으로 9월의 794시간 2분보다 줄었습니다.</p>
<ul>
<li><strong>패턴 1 — Hugging Face, Luma (Dream Machine), Black Forest Labs (FLUX)는 10월에 장애가 한 건도 없어 점수가 크게 올랐습니다.</strong> Hugging Face는 Fair 66점에서 Good 86점으로, Luma (Dream Machine)는 Fair 62점에서 Good 83점으로, Black Forest Labs (FLUX)는 Fair 70점에서 Good 84점으로 올랐습니다. No Official Uptime 표에서는 Replicate도 장애 없이 Degrading 47점에서 Good 76점으로 가장 크게 올랐습니다. 네 곳 모두 점수 상승의 대부분은 Recovery 지표에서 나왔습니다. 9월에는 길게 이어진 장애 때문에 이 지표가 낮았지만, 10월에는 만점을 받았습니다. 10월에 장애가 한 건도 없었던 서비스는 모두 14곳으로, 9월의 4곳보다 늘었습니다.</li>
<li><strong>패턴 2 — 이번 달 감지된 RTT 성능 저하 신호의 절반은 Deepgram에서 나왔습니다.</strong> AIWatch가 RTT를 직접 측정해 감지한 성능 저하 신호는 145건이며, 그중 107건은 해당 제공업체의 상태 페이지에 아무 이상도 표시되지 않았을 때 감지됐습니다. Deepgram에서 나온 신호는 73건이며, 그중 72건이 이런 경우였습니다. 신호가 두 번째로 많은 곳은 Helicone으로 35건입니다(<a href="#rtt-degradation-detection">RTT Degradation Detection</a> 참고).</li>
</ul>
</details>

![Daily Service Status](../assets/2026-10/uptime-heatmap.svg)

---

## 3-Month Trend

AIWatch Score direction over the last 3 months (2026-08 → 2026-10). The lines plot each service's composite Score. **Notable Movers** below are NOT ranked by these lines — a service earns its place, and its order, by the largest change on *any* of three axes (Score, recovery time, or total downtime), which is why one with a small Score move can top the list on a downtime swing the chart cannot show.

![AIWatch Score 3-month trend](../assets/2026-10/trend-chart.svg)

### Notable Movers

*The 5 services whose **Score, recovery time (MTTR), or total downtime** changed most over the window (ranked by the largest single change, not a fixed threshold). The metric in **bold** is the change that ranked each service here; 🔺 / 🔻 mark whether that headline metric improved or worsened — so a service can show a small Score gain yet land here, and read 🔻, because its downtime regressed.*

- 🔺 **Gemini API** — Score 88 → 56 → 74 (−14) · **MTTR — → 45h 11m → 2h 49m (−42h 22m)** · downtime — → 45h 11m → 2h 49m (−42h 22m)
- 🔺 **OpenAI API** — Score 74 → 65 → 71 (−3) · **MTTR 14h 33m → 2h 51m → 3h 15m (−11h 18m)** · downtime 29h 5m → 19h 55m → 32h 25m (+3h 20m)
- 🔺 **Voyage AI** — Score 74 → 78 → 79 (+5) · **MTTR 11h 20m → 22m → 34m (−10h 46m)** · downtime 11h 20m → 1h 26m → 34m (−10h 46m)
- 🔻 **OpenRouter** — Score 87 → 78 → 70 (−17) · **MTTR 1h 22m → 1h 37m → 9h 31m (+8h 9m)** · downtime 2h 44m → 4h 50m → 47h 37m (+44h 53m)
- 🔺 **Mistral API** — Score 42 → 73 → 82 (+40) · MTTR 6h 50m → 41m → 1h 34m (−5h 16m) · **downtime 129h 50m → 24h 29m → 3h 7m (−126h 43m)**

> **Downtime counting changed in September 2026**: from then on, time when several incidents were open at once counts once, and incidents opened by a provider's automatic monitor count as downtime. MTTR and downtime for the earlier months above are recounted from those months' incident records under the new rule, so they can differ from the figures in those months' own reports.

---


## AIWatch Score — October 2026 Reliability Rankings

**AIWatch Score (0–100)** is designed to answer one question:

> *"Which AI service is safest to rely on in production?"*

Combines four components — Uptime (40%), Incident affected days (25%), Recovery speed (15%), Responsiveness (20%, the p50 RTT + stability figures shown under [Responsiveness Inputs](#responsiveness-inputs-score-component)). The separate [API Response Time — Monthly p75](#api-response-time--monthly-p75) table is a network-latency reference that does *not* feed the Score; full breakdown of weights, fallbacks, and penalties is in [About This Report → AIWatch Score](#about-this-report). [How it's calculated →](https://ai-watch.dev/methodology#score)

*43 of 49 services ranked — 35 in the table below, 8 with no official uptime ranked separately under it. **Azure OpenAI, Grok, Grok Bot are excluded from this ranking** — no official uptime metric and no direct latency probe, so AIWatch can measure only two of the Score's four components and withholds a Score rather than rank on insufficient signal. Incidents are still tracked (see [Incident Summary](#incident-summary)). **Character.AI is excluded from this ranking** — its incident feed is frozen, so the Score would rest on a partial month (see "Stale source" under [Incident Summary](#incident-summary)). **Jina AI and Kimi App are excluded from this ranking** — they were added to AIWatch mid-month, so the partial-month Score rests on insufficient coverage; they rejoin once a full month of data accrues.*

| Rank | Service | Score | Grade | Uptime Source | Why |
|---|---|---|---|---|---|
| 1= | Windsurf (Devin Desktop) | 100 | Excellent | Official | Zero incidents, 100.00% uptime |
| 1= | Junie | 100 | Excellent | Official | Zero incidents, 100.00% uptime |
| 3 | Modal | 96 | Excellent | Platform | 6 incidents, fast recovery (avg 12m over 4) |
| 4 | GitHub Copilot | 90 | Excellent | Official | 3 incidents, avg 1h 29m |
| 5 | Cohere API | 88 | Good | Official | Zero incidents, 100.00% uptime — lost 12 points on Responsiveness (latency) |
| 6 | Cerebras Inference | 87 | Good | Official | Zero incidents, 100.00% uptime — lost 13 points on Responsiveness (latency) |
| 7 | Hugging Face | 86 | Good | Platform | Zero incidents, 100.00% uptime — lost 14 points on Responsiveness (latency) |
| 8= | Kimi API | 85 | Good | Official | Zero incidents, 99.98% uptime — lost <1 point on Uptime, 15 points on Responsiveness (latency) |
| 8= | fal.ai | 85 | Good | Official | Zero incidents, 100.00% uptime — lost 15 points on Responsiveness (latency) |
| 10= | Stability AI | 84 | Good | Official | Zero incidents, 100.00% uptime — lost 16 points on Responsiveness (latency) |
| 10= | Black Forest Labs (FLUX) | 84 | Good | Official | Zero incidents, 100.00% uptime — lost 16 points on Responsiveness (latency) |
| 12= | Perplexity | 83 | Good | Official | 1 incident, 37m |
| 12= | Fish Audio | 83 | Good | Platform | 3 incidents |
| 12= | Luma (Dream Machine) | 83 | Good | Platform | Zero incidents, 100.00% uptime — lost 17 points on Responsiveness (latency) |
| 12= | DeepSeek App | 83 | Good | Official | 6 incidents, avg 1h 15m |
| 16= | Mistral API | 82 | Good | Official | 3 incidents, avg 1h 34m over 2 |
| 16= | GroqCloud | 82 | Good | Official | 3 incidents, avg 2h 23m |
| 18 | claude.ai | 80 | Good | Official | 13 incidents, avg 1h 14m |
| 19 | Voyage AI | 79 | Good | Official | 1 incident, 34m |
| 20 | DeepSeek API | 78 | Good | Official | 5 incidents, avg 1h 29m |
| 21= | Pinecone | 77 | Good | Official | 2 incidents, avg 1h 10m over 1 |
| 21= | Twelve Labs | 77 | Good | Official | 12 incidents, fast recovery (avg 13m) |
| 21= | Langfuse | 77 | Good | Official | 4 incidents, avg 1h 9m |
| 24= | Together AI | 76 | Good | Platform | 39 incidents |
| 24= | AssemblyAI | 76 | Good | Official | 5 incidents, avg 42m over 4 |
| 26= | Runway | 75 | Good | Official | 5 incidents, avg 1h 44m over 4 |
| 26= | Codex | 75 | Good | Official | 7 incidents, avg 3h 32m over 6 |
| 28= | Claude API | 74 | Fair | Official | 12 incidents, avg 1h 2m |
| 28= | Claude Code | 74 | Fair | Official | 12 incidents, avg 59m |
| 30 | LangChain (LangSmith) | 72 | Fair | Official | 5 incidents, avg 1h 37m |
| 31 | OpenAI API | 71 | Fair | Official | 13 incidents, avg 3h 15m over 10 |
| 32 | OpenRouter | 70 | Fair | Official | 5 incidents, avg 9h 31m |
| 33 | turbopuffer | 69 | Fair | Official | 1 incident, 7h 27m |
| 34 | Fireworks AI | 67 | Fair | Official | 69 incidents, avg 39m over 66 |
| 35 | ChatGPT | 58 | Fair | Official | 28 incidents, avg 3h 13m over 21 |

**No Official Uptime**

*Scored on Incidents + Recovery + Responsiveness only — no official uptime metric, so these Scores are not on the same scale as a Score built from a measured uptime. Ranked separately rather than merged into one shared rank.*

| Rank | Service | Score | Grade | Why |
|---|---|---|---|---|
| 1= | SpaceXSI API | 76 | Good | Zero incidents — lost 24 points on Responsiveness (latency) |
| 1= | Replicate | 76 | Good | Zero incidents — lost 24 points on Responsiveness (latency) |
| 3 | Gemini API | 74 | Fair | 1 incident, 2h 49m |
| 4 | Amazon Bedrock | 72 | Fair | Zero incidents — lost 28 points on Responsiveness (latency) |
| 5 | Helicone | 61 | Fair | 16 incidents |
| 6 | ElevenLabs | 55 | Fair | 10 incidents, avg 1h 38m over 9 |
| 7 | Deepgram | 50 | Degrading | 8 incidents, avg 3h 53m over 7 |
| 8 | Cursor | 43 | Degrading | 24 incidents, avg 1h 56m over 21 |

**Grade scale**: Excellent (90+) · Good (75+) · Fair (55+) · Degrading (40+) · Unstable (<40)

<!-- Generate with: node scripts/generate-charts.js 2026-10/index.md -->
![AIWatch Score Rankings](../assets/2026-10/score-chart.svg)

> **Uptime Source column**: Official · Platform · No uptime. Platform figures are not on the same basis as Official — see [About This Report → Uptime Source](#about-this-report).
> <!-- Keep this caption short — full definitions live in the About This Report methodology section to avoid duplicating them here. -->

---

## 30-Day Uptime

Uptime computed by AIWatch — never a copy of the percentage a provider displays on its own page (those use different periods and different definitions of downtime). The exact method differs by source; see [About This Report → Uptime Source](#about-this-report) for what Official vs Platform means. A service can read 100.00% here and still show an incident in the Incident Summary — for example when the incident sat on a component outside this figure's scope, or the status page never marked any component degraded or down while it was open. See [About This Report → Uptime Metrics](#about-this-report). Full method: [ai-watch.dev/methodology](https://ai-watch.dev/methodology#uptime). The narrative-driven sections below (Incident Summary / Notable Incidents / Observations) cover what these numbers mean for vendor selection.

<table class="uptime-cols">
<thead><tr><th>Service</th><th>Uptime</th></tr></thead>
<tbody>
<tr><td>Cohere API</td><td>100.00%</td></tr>
<tr><td>Cerebras Inference</td><td>100.00%</td></tr>
<tr><td>Hugging Face</td><td>100.00%</td></tr>
<tr><td>fal.ai</td><td>100.00%</td></tr>
<tr><td>Stability AI</td><td>100.00%</td></tr>
<tr><td>Black Forest Labs (FLUX)</td><td>100.00%</td></tr>
<tr><td>Luma (Dream Machine)</td><td>100.00%</td></tr>
<tr><td>GitHub Copilot</td><td>100.00%</td></tr>
<tr><td>Windsurf (Devin Desktop)</td><td>100.00%</td></tr>
<tr><td>Junie</td><td>100.00%</td></tr>
<tr><td>GroqCloud</td><td>99.98%</td></tr>
<tr><td>Kimi API</td><td>99.98%</td></tr>
<tr><td>Modal</td><td>99.98%</td></tr>
<tr><td>Twelve Labs</td><td>99.98%</td></tr>
<tr><td>Runway</td><td>99.98%</td></tr>
<tr><td>Kimi App</td><td>99.98%</td></tr>
<tr><td>Perplexity</td><td>99.97%</td></tr>
<tr><td>AssemblyAI</td><td>99.97%</td></tr>
<tr><td>Fish Audio</td><td>99.97%</td></tr>
<tr><td>Voyage AI</td><td>99.97%</td></tr>
<tr><td>Mistral API</td><td>99.96%</td></tr>
<tr><td>Pinecone</td><td>99.96%</td></tr>
<tr><td>Langfuse</td><td>99.94%</td></tr>
<tr><td>Claude API</td><td>99.85%</td></tr>
<tr><td>Together AI</td><td>99.85%</td></tr>
<tr><td>claude.ai</td><td>99.84%</td></tr>
<tr><td>Claude Code</td><td>99.84%</td></tr>
<tr><td>OpenRouter</td><td>99.82%</td></tr>
<tr><td>DeepSeek API</td><td>99.78%</td></tr>
<tr><td>LangChain (LangSmith)</td><td>99.78%</td></tr>
<tr><td>turbopuffer</td><td>99.68%</td></tr>
<tr><td>Jina AI</td><td>99.66%</td></tr>
<tr><td>Codex</td><td>99.59%</td></tr>
<tr><td>DeepSeek App</td><td>99.39%</td></tr>
<tr><td>Fireworks AI</td><td>99.26%</td></tr>
<tr><td>OpenAI API</td><td>99.04%</td></tr>
<tr><td>ChatGPT</td><td>98.33%</td></tr>
</tbody>
</table>

*Amazon Bedrock, Azure OpenAI, Character.AI, Cursor, Deepgram, ElevenLabs, Gemini API, Grok, Grok Bot, Helicone, Replicate, and SpaceXSI API have no comparable uptime figure for October, so they're excluded from this table — Cursor, ElevenLabs and Helicone because their status sources changed (see [Status Source Changes](#status-source-changes)). (SpaceXSI API's [status page](https://status.x.ai) does expose per-endpoint live success rates measured since its monitoring system's last restart, but those numbers are not directly comparable to the figures above.)*

---

## Component Reliability

> AIWatch surfaces a **per-component uptime breakdown** — each multi-surface service's weakest component over the days AIWatch could read its status page, the surface most likely to be your bottleneck that a single service-level uptime number hides. It is a different measurement from the 30-Day Uptime table and **is not a Score input**; see [About This Report → Component Reliability](#about-this-report).

| Service | Weakest Component | Uptime | Components |
|---|---|---|---|
| LangChain (LangSmith) | LangSmith Sandboxes | 83.82% | 10 |
| ChatGPT | Codex in ChatGPT Desktop | 91.11% | 15 |
| Cursor | Cloud Agents | 95.93% | 8 |
| claude.ai | Claude Cowork | 98.23% | 2 |
| Fireworks AI | Kimi K3 | 98.91% | 22 |
| OpenAI API | Images | 99.01% | 14 |
| Deepgram | DG Whisper Cloud | 99.22% | 7 |
| AssemblyAI | Asynchronous API | 99.54% | 3 |
| Twelve Labs | Search Knowledge Store API | 99.64% | 20 |
| GroqCloud | minimaxai/minimax-m2.7 | 99.69% | 21 |
| Langfuse | Public API | 99.81% | 3 |
| Pinecone | Index Management | 99.84% | 5 |
| Runway | App | 99.85% | 3 |
| ElevenLabs | All features | 99.86% | 8 |
| GitHub Copilot | Copilot AI Model Providers | 99.87% | 2 |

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
| Gemini API | 82 ms | 0.75 |
| Claude API | 162 ms | 0.58 |
| Claude Code | 162 ms | 0.58 |
| Codex | 185 ms | 0.65 |
| OpenAI API | 185 ms | 0.65 |
| Mistral API | 193 ms | 0.66 |
| Fireworks AI | 244 ms | 0.75 |
| GroqCloud | 247 ms | 0.66 |
| Cohere API | 251 ms | 0.69 |
| Together AI | 312 ms | 0.67 |
| Cerebras Inference | 344 ms | 0.70 |
| Perplexity | 385 ms | 0.79 |
| Hugging Face | 419 ms | 0.72 |
| Replicate | 430 ms | 0.81 |
| OpenRouter | 501 ms | 0.70 |
| ElevenLabs | 513 ms | 0.68 |
| SpaceXSI API | 516 ms | 0.65 |
| fal.ai | 575 ms | 0.65 |
| Kimi API | 666 ms | 0.53 |
| DeepSeek API | 692 ms | 0.45 |
| Stability AI | 704 ms | 0.71 |
| Fish Audio | 848 ms | 0.58 |
| AssemblyAI | 961 ms | 0.55 |
| Black Forest Labs (FLUX) | 988 ms | 0.57 |
| Voyage AI | 991 ms | 0.64 |
| Pinecone | 1008 ms | 0.54 |
| LangChain (LangSmith) | 1136 ms | 0.51 |
| Twelve Labs | 1239 ms | 0.50 |
| Runway | 1303 ms | 0.56 |
| turbopuffer | 1441 ms | 0.52 |
| Luma (Dream Machine) | 1460 ms | 0.59 |
| Helicone | 1535 ms | 0.50 |
| Cursor | 1586 ms | 0.58 |
| Langfuse | 1636 ms | 0.52 |
| Amazon Bedrock | 1708 ms | 0.57 |
| Deepgram | 1834 ms | 0.73 |

---


## API Response Time — Monthly p75

These p75 figures are a network-latency reference: direct API-endpoint round-trip time, probed from the Cloudflare Workers edge every 5 minutes — not inference latency. A probe that timed out measured no round trip and is left out of these figures; from October 2026, so is a probe answered with a server error (HTTP 5xx). Lower is better. **This table does not feed the Score** — the Score's Responsiveness component reads the *median* (p50) RTT and its stability instead, shown above under [Responsiveness Inputs](#responsiveness-inputs-score-component). So this table ranks *which service is fastest on the network*, while [AIWatch Score](#aiwatch-score--october-2026-reliability-rankings) ranks *which is safest to rely on*. A service AIWatch does not probe has no row here; that alone does not drop it from the Score ranking.

<!-- Data source: curl https://api.ai-watch.dev/api/probe/history?days=30 -->
<!-- One row per service with an archived avgLatencyMs (the probe set is on /methodology). A service AIWatch does not probe simply has no row here; that alone does not affect its Score. -->
<!-- p95 + Spikes are present in probe:daily:{date} (CLAUDE.md KV schema) but not yet
     surfaced by /api/report. vs-Last-Month additionally requires reading the previous
     month's archive:monthly:* and computing deltas. Re-add the columns once the
     report API carries them — file a tracking issue if not already open. -->

| Rank | Service | p75 (ms) |
|---|---|---|
| 1 | Gemini API | 106 |
| 2 | Claude API | 206 |
| 3 | OpenAI API | 235 |
| 4 | Mistral API | 249 |
| 5 | GroqCloud | 320 |
| 6 | Fireworks AI | 322 |
| 7 | Cohere API | 324 |
| 8 | Together AI | 394 |
| 9 | Cerebras Inference | 455 |
| 10 | Perplexity | 529 |
| 11 | Hugging Face | 547 |
| 12 | Replicate | 585 |
| 13 | OpenRouter | 645 |
| 14= | SpaceXSI API | 667 |
| 14= | ElevenLabs | 667 |
| 16 | fal.ai | 748 |
| 17 | Kimi API | 804 |
| 18 | DeepSeek API | 816 |
| 19 | Stability AI | 931 |
| 20 | Fish Audio | 1063 |
| 21 | Jina AI | 1123 |
| 22 | AssemblyAI | 1214 |
| 23 | Pinecone | 1240 |
| 24 | Black Forest Labs (FLUX) | 1249 |
| 25 | Voyage AI | 1292 |
| 26 | LangChain (LangSmith) | 1393 |
| 27 | Twelve Labs | 1542 |
| 28 | Runway | 1652 |
| 29 | turbopuffer | 1799 |
| 30 | Character.AI | 1876 |
| 31 | Luma (Dream Machine) | 1881 |
| 32 | Helicone | 1971 |
| 33 | Cursor | 2015 |
| 34 | Langfuse | 2049 |
| 35 | Amazon Bedrock | 2204 |
| 36 | Deepgram | 2412 |


---

## Detection & RTT Degradation

### RTT Degradation Detection

AIWatch's direct RTT probes flagged **145** RTT degradation signals this month, of which **107** were **not reflected on the providers' official status pages at the time of detection**.

| Service | RTT Degradations | Not on Status Page |
|---|---|---|
| Deepgram | 73 | 72 |
| Helicone | 35 | 0 |
| Perplexity | 12 | 12 |
| Gemini API | 6 | 6 |
| Hugging Face | 5 | 5 |
| Langfuse | 2 | 2 |
| Runway | 2 | 2 |
| Amazon Bedrock | 2 | 2 |
| Luma (Dream Machine) | 2 | 2 |
| Character.AI | 2 | 0 |
| ElevenLabs | 1 | 1 |
| Jina AI | 1 | 1 |
| Cursor | 1 | 1 |
| Fireworks AI | 1 | 1 |

> A detection is a signal, not a confirmed outage — what is counted: [How AIWatch Works → Detection](https://ai-watch.dev/methodology#detection).

---


## AI Prediction Accuracy

When an incident opens, AIWatch's AI publishes an estimated recovery window. **117** of those estimates could be scored against the incident's actual recovery in October. Median absolute error: **48m**.

| Metric | Value |
|---|---|
| Estimates scored | 117 |
| Median absolute error | 48m |
| Recovered within ½× to 1× the estimate | 29 (25%) |
| Recovered in under half the estimate | 55 (47%) |
| Took longer than the estimate | 33 (28%) |

> **How this is scored**: the estimate is the upper bound of the recovery window AIWatch published for that incident, and the error is the gap between that bound and the actual recovery. The three outcome rows add up to the estimates scored. One provider incident affecting several services is scored once. Not every incident carries an estimate, so this is a sample of the month's incidents — it is not comparable to the incident counts elsewhere in this report.

**Against past recovery times.** Would a simpler rule have done as well? For **90** of these incidents the service had enough earlier recorded incidents to estimate from how long they took. The same incidents, scored against each estimate:

| Estimate | Within ½× to 1× | Under ½× | Took longer | Median absolute error |
|---|---|---|---|---|
| AIWatch AI estimate | 18 | 44 | 28 | 54m |
| Past median recovery | 28 | 20 | 42 | 30m |
| Past 80th-percentile recovery | 10 | 62 | 18 | 1h 20m |

Recovered within ½× to 1× the estimate: **18** of 90 for the AI estimate, 28 for the past median, 10 for the past 80th percentile. Took longer than the estimate: 28, 42 and 18.

> The AI estimate is made after an incident opens, sometimes hours in; the past-recovery figures use only incidents that had ended before it started. That difference is not adjusted for.

---


## Status Source Changes

In October, 3 services lost the uptime figure AIWatch computes — Official for Cursor and ElevenLabs, Platform for Helicone:

- **Cursor**: `status.cursor.com` now redirects to `status.x.ai`, the SpaceXSI status page, replacing its Atlassian Statuspage. Status and incidents still come through, but the new page offers only a per-day label for each component and no duration, so AIWatch cannot compute uptime from it, and will not while the page stays this way.
- **ElevenLabs**: it recreated its incident.io status page on 16 October, and the new page's history is too short to stand as a month's uptime.
- **Helicone**: its Better Stack page now points at new monitors whose history starts on 28 October, also too short to stand as a month's uptime.

AIWatch uses a newly started history for a month's uptime only once it covers 30 days, so ElevenLabs and Helicone get theirs back from then.

All three are therefore ranked in the No Official Uptime table under the [rankings](#aiwatch-score--october-2026-reliability-rankings), on Incidents, Recovery and Responsiveness only. Scored the same way, September would read as follows. Those September figures are derived from the published Score and that month's uptime, so they can be off by a point.

| Service | September published | September without uptime | October | October Incidents (of 25) | October Recovery (of 15) | October Responsiveness (of 20) |
|---|---|---|---|---|---|---|
| Cursor | 64 | 48 | 43 | 11.3 | 11.3 | 3.3 |
| ElevenLabs | 63 | 55 | 55 | 16.9 | 10.8 | 5.4 |
| Helicone | 85 | 75 | 61 | 18 | 15 | 3.9 |

On that basis ElevenLabs is within a point of September, so its fall from Fair 63 is mostly the change of scale, while Cursor and Helicone fell.

Helicone's Recovery is the full 15 because none of its 16 reconstructed entries carries a recovery time, so that component does not reflect the outage described in [Notable Incidents](#notable-incidents) item 1.

---

## Incident Summary

> **Reading the count column**: The count is how many incidents a provider published for that service. Granularity differs — Anthropic posts a separate incident per model ("Elevated errors for Claude Opus 4.7"), and Together AI's status page tracks each model as its own component — so both show higher totals than providers that post one incident per event. Higher count ≠ lower reliability; adjust for granularity before comparing across providers. A Platform-source service can also carry **reconstructed** entries, counted one per (component, downtime day) instead of one per event. They count toward Inc and Downtime, but carry no recovery time, so they are left out of the Longest and Avg Resolution columns. A month mixing the two is not continuous with earlier months. Entries that overlap in time form one impact window, and Longest is the longest window. Where Avg Resolution reads "… over N", the average is taken over N impact windows, not over every entry. Full rules: [How AIWatch Works → Incident counting](https://ai-watch.dev/methodology#incidents).
>
> **Longest and Avg Resolution read "—" for Helicone, Together AI, Fish Audio.** Every entry for these services this month is reconstructed, so none carries a recovery time.

<table>
<thead>
<tr><th>Service</th><th>Inc</th><th>Downtime (longest)</th><th class="hide-mobile">Longest</th><th class="hide-mobile">Avg Resolution</th></tr>
</thead>
<tbody>
<tr><td>Helicone</td><td>16</td><td>189h 4m</td><td class="hide-mobile">—</td><td class="hide-mobile">—</td></tr>
<tr><td>ChatGPT</td><td>28</td><td>67h 31m (19h 7m)</td><td class="hide-mobile">19h 7m</td><td class="hide-mobile">3h 13m over 21</td></tr>
<tr><td>OpenRouter</td><td>5</td><td>47h 37m (37h 54m)</td><td class="hide-mobile">37h 54m</td><td class="hide-mobile">9h 31m</td></tr>
<tr><td>Fireworks AI</td><td>69</td><td>43h 23m (5h 19m)</td><td class="hide-mobile">5h 19m</td><td class="hide-mobile">39m over 66</td></tr>
<tr><td>Cursor</td><td>24</td><td>40h 30m (9h 35m)</td><td class="hide-mobile">9h 35m</td><td class="hide-mobile">1h 56m over 21</td></tr>
<tr><td>OpenAI API</td><td>13</td><td>32h 25m (15h 1m)</td><td class="hide-mobile">15h 1m</td><td class="hide-mobile">3h 15m over 10</td></tr>
<tr><td>Together AI</td><td>39</td><td>29h 6m</td><td class="hide-mobile">—</td><td class="hide-mobile">—</td></tr>
<tr><td>Deepgram</td><td>8</td><td>27h 8m (19h)</td><td class="hide-mobile">19h</td><td class="hide-mobile">3h 53m over 7</td></tr>
<tr><td>Grok Bot</td><td>19</td><td>25h 1m (5h 19m)</td><td class="hide-mobile">5h 19m</td><td class="hide-mobile">1h 23m over 18</td></tr>
<tr><td>Codex</td><td>7</td><td>21h 12m (8h 27m)</td><td class="hide-mobile">8h 27m</td><td class="hide-mobile">3h 32m over 6</td></tr>
<tr><td>claude.ai</td><td>13</td><td>16h 4m (4h 17m)</td><td class="hide-mobile">4h 17m</td><td class="hide-mobile">1h 14m</td></tr>
<tr><td>ElevenLabs</td><td>10</td><td>14h 43m (4h 58m)</td><td class="hide-mobile">4h 58m</td><td class="hide-mobile">1h 38m over 9</td></tr>
<tr><td>Claude API</td><td>12</td><td>12h 28m (6h 16m)</td><td class="hide-mobile">6h 16m</td><td class="hide-mobile">1h 2m</td></tr>
<tr><td>Claude Code</td><td>12</td><td>11h 47m (3h 47m)</td><td class="hide-mobile">3h 47m</td><td class="hide-mobile">59m</td></tr>
<tr><td>Jina AI</td><td>81</td><td>10h 10m (1h 10m)</td><td class="hide-mobile">1h 10m</td><td class="hide-mobile">12m over 52</td></tr>
<tr><td>LangChain (LangSmith)</td><td>5</td><td>8h 5m (5h 4m)</td><td class="hide-mobile">5h 4m</td><td class="hide-mobile">1h 37m</td></tr>
<tr><td>DeepSeek App</td><td>6</td><td>7h 29m (4h 53m)</td><td class="hide-mobile">4h 53m</td><td class="hide-mobile">1h 15m</td></tr>
<tr><td>turbopuffer</td><td>1</td><td>7h 27m (7h 27m)</td><td class="hide-mobile">7h 27m</td><td class="hide-mobile">7h 27m</td></tr>
<tr><td>DeepSeek API</td><td>5</td><td>7h 23m (4h 53m)</td><td class="hide-mobile">4h 53m</td><td class="hide-mobile">1h 29m</td></tr>
<tr><td>GroqCloud</td><td>3</td><td>7h 9m (6h 6m)</td><td class="hide-mobile">6h 6m</td><td class="hide-mobile">2h 23m</td></tr>
<tr><td>Runway</td><td>5</td><td>6h 54m (4h 15m)</td><td class="hide-mobile">4h 15m</td><td class="hide-mobile">1h 44m over 4</td></tr>
<tr><td>Langfuse</td><td>4</td><td>4h 34m (1h 31m)</td><td class="hide-mobile">1h 31m</td><td class="hide-mobile">1h 9m</td></tr>
<tr><td>GitHub Copilot</td><td>3</td><td>4h 28m (2h 30m)</td><td class="hide-mobile">2h 30m</td><td class="hide-mobile">1h 29m</td></tr>
<tr><td>Mistral API</td><td>3</td><td>3h 7m (2h 45m)</td><td class="hide-mobile">2h 45m</td><td class="hide-mobile">1h 34m over 2</td></tr>
<tr><td>Gemini API</td><td>1</td><td>2h 49m (2h 49m)</td><td class="hide-mobile">2h 49m</td><td class="hide-mobile">2h 49m</td></tr>
<tr><td>AssemblyAI</td><td>5</td><td>2h 48m (1h 19m)</td><td class="hide-mobile">1h 19m</td><td class="hide-mobile">42m over 4</td></tr>
<tr><td>Twelve Labs</td><td>12</td><td>2h 41m (44m)</td><td class="hide-mobile">44m</td><td class="hide-mobile">13m</td></tr>
<tr><td>Fish Audio</td><td>3</td><td>1h 42m</td><td class="hide-mobile">—</td><td class="hide-mobile">—</td></tr>
<tr><td>Modal</td><td>6</td><td>1h 40m (34m)</td><td class="hide-mobile">34m</td><td class="hide-mobile">12m over 4</td></tr>
<tr><td>Pinecone</td><td>2</td><td>1h 10m (1h 10m)</td><td class="hide-mobile">1h 10m</td><td class="hide-mobile">1h 10m over 1</td></tr>
<tr><td>Grok</td><td>2</td><td>1h 10m (1h 4m)</td><td class="hide-mobile">1h 4m</td><td class="hide-mobile">35m</td></tr>
<tr><td>Perplexity</td><td>1</td><td>37m (37m)</td><td class="hide-mobile">37m</td><td class="hide-mobile">37m</td></tr>
<tr><td>Voyage AI</td><td>1</td><td>34m (34m)</td><td class="hide-mobile">34m</td><td class="hide-mobile">34m</td></tr>
<tr><td>Kimi App</td><td>6</td><td>15m (7m)</td><td class="hide-mobile">7m</td><td class="hide-mobile">3m</td></tr>
</tbody>
</table>

**Zero incidents (14 services):** Amazon Bedrock, Azure OpenAI, Cohere API, Cerebras Inference, SpaceXSI API, Kimi API, Hugging Face, Replicate, fal.ai, Stability AI, Black Forest Labs (FLUX), Luma (Dream Machine), Windsurf (Devin Desktop), Junie — confirmed via their status-page incident feeds.

**Stale source (1 service):** Character.AI — AIWatch can no longer read its incident feed, which is frozen at the last reachable fetch. The incident count covers only the window up to that cutoff, not the full month, so treat it as a floor rather than a verified picture. A frozen feed also removes the service from the Score ranking.

---

## Notable Incidents

### 1. api.hconeai.com down for most of a week
**Affected**: Helicone — api.hconeai.com, and eu.api.helicone.ai for the last 2 days
**Duration**: 163h 37m on api.hconeai.com

Between 2 and 10 October, the status page's daily record marks api.hconeai.com down on 8 consecutive days, 6 of them for the whole day. These are entries reconstructed from that record, not incidents Helicone posted, so they carry no recovery time. Together with the EU endpoint they make up 186h 28m of Helicone's 189h 4m, a total that adds the 2 endpoints rather than counting the overlap once. AIWatch's own probe also recorded 1,958 HTTP 5xx answers from Helicone over the month.

### 2. Elevated Work Mode errors
**Affected**: ChatGPT — Work mode
**Duration**: 19h 7m

Filed at minor impact on 5 October, the longest ChatGPT incident counted toward its downtime. It overlapped a 7h 3m entry from the same day, *"Elevated errors in ChatGPT conversations"*. *"Delayed Costs data in the Compliance API"* ran longer in 2 entries (70h 40m and 41h 45m), but their title names compliance and carries no error or outage wording, which AIWatch treats as a non-outage notice, so neither is counted in ChatGPT's 67h 31m.

### 3. Elevated 5xx errors
**Affected**: Deepgram
**Duration**: 19h

Filed at major impact on 22 October, the only major entry among Deepgram's 8, and 19h of its 27h 8m total downtime this month. A 2h 26m entry, *"Elevated Latency and Errors for Batch STT"*, fell inside the same window.

### 4. Delayed usage data and budget enforcement
**Affected**: OpenRouter — usage data and budget enforcement
**Duration**: 37h 54m

Filed at minor impact, from 15 to 17 October. The title describes usage reporting and budget limits running late, not API requests failing. OpenRouter's only major entry, *"Video webhooks are not being called"*, lasted 2h 10m.

### 5. Elevated rate of 5xx in gcp-us-central1
**Affected**: turbopuffer — gcp-us-central1
**Duration**: 7h 27m

turbopuffer's only incident of the month, filed at major impact on 8 October. It fell from Good 79 to Fair 69, most of it on Recovery, which this single 7h 27m entry set.

### 6. DeepSeek Web/API partially unavailable
**Affected**: DeepSeek API and DeepSeek App
**Duration**: 4h 53m

Filed at critical impact on 15 October, the longest critical-impact entry of the month. The same entry covers the web product and the API, so it appears in both DeepSeek rows of the Incident Summary.

---

## Observations

**This month's** per-service resilience deltas — what each service's data *newly* argues for. The evergreen, month-to-month-stable patterns (per-model monitoring, Voice-Agent isolation, key rotation, retry-timeout tuning, failover mechanics) live once in **[Resilience Patterns](../resilience/)** — link there, don't re-explain them. Each bullet ties THIS month's failure mode to the relevant pattern and adds only what's new.

- **Do not treat OpenRouter's budget limits as your only spending stop.** The notice in [Notable Incidents](#notable-incidents) item 4 names budget enforcement as delayed, so keep a spend check of your own on anything that bills per request.
- **If a GLM 5.3 model is in your Fireworks AI route, keep a second model ready.** 24 of Fireworks AI's 69 October incidents name a GLM 5.3 model, including its longest at 5h 19m. Its count rose from 36 to 69 while its Score fell from Good 82 to Fair 67 — see [Resilience → Fireworks AI](../resilience/#fireworks-ai).
- **Cursor's 2 longest entries overlapped on 29–30 October.** *"Investigating Service Degradation with VS Code Extensions"* (9h 35m) and *"Cloud Agent Degradation"* (7h 42m), both filed at minor impact; the shorter ran entirely inside the longer. If your fallback is another Cursor surface, plan for both being degraded at once, and set the switch point by how long you can tolerate it — see [Resilience → Retry / timeout tuning](../resilience/#retry--timeout-tuning-general).

---

## Security Alerts

> **Note:** Security alerts captured during the month from OSV.dev (AI SDK package vulnerabilities), Hacker News (security posts mentioning monitored services), and NVD (first-party product CVEs). Section omitted for months without detections.

**Total alerts:** 5

**By source**

| Source | Count |
|---|---|
| Hacker News | 2 |
| NVD | 2 |
| OSV.dev | 1 |
{: .numeric-table .label-first}

**By severity**

| Critical | High | Medium | Low |
| --- | --- | --- | --- |
| 0 | 3 | 0 | 0 |
{: .numeric-table}

**Most affected services**

- **Product**: a CVE in the service's own product (NVD)
- **SDK**: a CVE in an SDK/package you install (OSV)

| Service | Product | SDK | Total |
|---|---|---|---|
| Claude Code | 2 | 0 | 2 |
| Hugging Face | 0 | 1 | 1 |
{: .numeric-table .label-first}

### Top Findings



#### 1. [CVE-2026-86063: Prior to 2.1.179, the Claude Code and Claude Desktop plugin installation flow runs git checkout for a marketplace-pinned commit without v...](https://nvd.nist.gov/vuln/detail/CVE-2026-86063) · `high`
- **Source:** NVD
- **Affected:** Claude Code
- **Detected:** 2026-10-13

#### 2. [CVE-2026-103435: Claude Code validated that a target file path resided within the project working directory at permission-check time, but re-resolved the ...](https://nvd.nist.gov/vuln/detail/CVE-2026-103435) · `high`
- **Source:** NVD
- **Affected:** Claude Code
- **Detected:** 2026-10-07

#### 3. [Hugging Face Transformers downloads custom generation code before trust consent](https://nvd.nist.gov/vuln/detail/CVE-2026-80047) · `high`
- **Source:** OSV.dev
- **Affected:** Hugging Face
- **Detected:** 2026-10-01

#### 4. [Visual Studio Copilot and SSMS Remote Code Execution (CVE-2026-103572)](https://embracethered.com/blog/posts/2026/visual-studio-copilot-remote-code-execution/) · `unrated`
- **Source:** Hacker News
- **Detected:** 2026-10-14

#### 5. [From Select to Sysadmin: Hijacking Microsoft SQL Copilot (CVE-2026-65669)](https://embracethered.com/blog/posts/2026/from-select-to-sysadmin-sql-copilot-bluehat-asia/) · `unrated`
- **Source:** Hacker News
- **Detected:** 2026-10-01

---


## About This Report

* **Data Sources:** Real-time data is aggregated from official status pages via multiple frameworks, including Atlassian Statuspage, incident.io, Google Cloud Status, Better Stack, Instatus, OnlineOrNot, and RSS feeds (Source: [ai-watch.dev](https://ai-watch.dev)).
* **Monitoring Frequency:** All 49 services are polled every **5 minutes** via Cloudflare Workers. Those with a probeable API endpoint also get a direct response-time (RTT) health-check at the same interval.
* **AIWatch Score (0–100):** Calculated from four components — **Uptime** (40%), **Incident affected days** (25%), **Recovery speed** (15%), and **Responsiveness** (20%). A service with no probe endpoint is scored on the remaining components rescaled to 100, with **no penalty**. A service that has a probe but fewer than 7 days of samples gets that same rescale **plus a 5% penalty** until its probe data matures. Full methodology: [ai-watch.dev/methodology#score](https://ai-watch.dev/methodology#score)
* **Uptime Source:** *Official* = AIWatch computes an uptime figure from the incident and outage records the provider publishes on its status page. *Platform* = a different computation built from the status-page platform's own monitors (Better Stack) rather than incidents the provider declared. *No uptime* = no uptime figure resolved for this row — usually because the status page publishes none, occasionally a figure AIWatch computed but withheld; a service in this tier may still publish incident records, which is what drives the MTTR/downtime figures elsewhere in this report. The exact window and weighting behind each figure varies by status-page platform; full source-by-source method: [ai-watch.dev/methodology](https://ai-watch.dev/methodology#uptime). The Score then drops its 40-point Uptime component and is rescaled over the remaining signals (incidents, recovery, responsiveness), so the result is **not** on the same scale as a Score built from a measured uptime. Where this report knows which services those are, they are **ranked in their own table**, never merged into a single rank sequence. A service with **neither** uptime **nor** a probe has too little signal, so its Score is withheld and it is not ranked at all. The note above the Score table names whichever services that is — the membership is read from the data, not fixed here. A service AIWatch tracked for only part of the month is **excluded from the ranking** rather than labelled — its partial-month Score would rest on insufficient coverage. The label describes the Uptime input, not the Score's rigour.
* **Uptime Metrics:** Every percentage in the 30-Day Uptime table is computed by AIWatch from the outage records the status page publishes — never copied from the figure a provider displays on its own page, and computed by a different method depending on the Uptime Source (see *Uptime Source* above). Its **scope** depends on what the page exposes: a single component for some services, a worst-of across a component set for others, an upstream platform monitor for others still. A service with no resolved uptime figure (see *No uptime* under *Uptime Source* above) doesn't get a row in this table at all. A service's **Incident Summary** count and total downtime are not limited to that same scope, though — an incident on a component outside it still adds to those totals without moving the uptime percentage, which is why the two can diverge sharply for one long incident on a narrower surface. An incident can also add to those totals without moving the uptime percentage when the status page never marks any component degraded or down while it is open.
* **Component Reliability:** A **different measurement** from every other uptime figure in this report — do not compare them. AIWatch polls each service's status page every 5 minutes and, per component, counts a poll as good **only** when that component reads `operational`; `degraded` and `partial outage` both count against it, with no weighting by incident severity (severity is recorded per *service*, not per component). The percentage is that ratio of good polls, over the days AIWatch could read the page. Only components AIWatch surfaces for that service are counted — billing, docs and compliance surfaces are excluded — and a service needs at least two of them to appear at all. The table lists only each service's **weakest** component, and only when it fell below 99.9%: it is a list of where to look, not a ranking of everything.
* **Timezone Standard:** All timestamps are recorded in **UTC**.

**Next report**: November 2026

---

- **Live status** — [ai-watch.dev](https://ai-watch.dev)
- **Slack/Discord alerts** — [ai-watch.dev/#settings](https://ai-watch.dev/#settings)
- **Score methodology** — [ai-watch.dev/methodology#score](https://ai-watch.dev/methodology#score)
- **All reports** — [ai-watch.dev/reports](https://ai-watch.dev/reports/)

---

- *Have feedback or spotted an error?* [Open an issue](https://github.com/bentleypark/aiwatch/issues/new)
- *Want us to track a service?* [Request here](https://github.com/bentleypark/aiwatch/issues/new?template=service_request.md)
