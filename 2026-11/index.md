---
layout: page
title: "November 2026 AI Reliability Report"
description: "Monthly reliability report for 51 AI services including OpenAI, Anthropic Claude, Gemini, Amazon Bedrock, Pinecone, and more. Uptime, incidents, and AIWatch Score rankings."
date: 2026-12-09
published: false
---

> **Source**: [ai-watch.dev](https://ai-watch.dev) — Real-time AI service status monitoring
> **Period**: November 1–30, 2026
> **Published**: December 2026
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
<tr data-service="chatgpt"><td>ChatGPT</td><td>15</td><td>28</td><td>▼ 13</td><td>29h 49m · 12 November</td></tr>
<tr data-service="claudeai"><td>claude.ai</td><td>15</td><td>13</td><td>▲ 2</td><td>164h 35m · 24 November</td></tr>
<tr data-service="deepseekapp"><td>DeepSeek App</td><td>3</td><td>6</td><td>▼ 3</td><td>1h 50m · 3 November</td></tr>
<tr data-service="grok"><td>Grok</td><td>1</td><td>2</td><td>▼ 1</td><td>1h 4m · 10 November</td></tr>
<tr data-service="grokbot"><td>Grok Bot</td><td>7</td><td>—</td><td>—</td><td>1h 32m · 12 November</td></tr>
<tr data-service="kimiapp"><td>Kimi App</td><td>10</td><td>—</td><td>—</td><td>1h 21m · 19 November</td></tr>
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
<tr data-service="junie"><td>Junie</td><td>0</td><td>0</td><td>±0</td><td>—</td></tr>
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
<p>이 리포트는 제공업체가 상태 페이지에 올린 장애와 AIWatch의 직접 측정을 다룹니다. 모델 답변의 품질은 측정하지 않습니다. 제공업체마다 장애를 나누는 기준이 달라, 여기서는 건수를 다른 서비스가 아니라 같은 서비스의 지난달과만 비교합니다.</p>
<p><strong>AI 앱</strong></p>
<table class="numeric-table label-first glance-table">
<thead>
<tr><th rowspan="2">서비스</th><th colspan="3">장애 건수</th><th rowspan="2">가장 긴 장애 (지속 시간 · 시작일)</th></tr>
<tr><th>11월</th><th>10월</th><th>10월 대비</th></tr>
</thead>
<tbody>
<tr data-service="chatgpt"><td>ChatGPT</td><td>15</td><td>28</td><td>▼ 13</td><td>29시간 49분 · 11월 12일</td></tr>
<tr data-service="claudeai"><td>claude.ai</td><td>15</td><td>13</td><td>▲ 2</td><td>164시간 35분 · 11월 24일</td></tr>
<tr data-service="deepseekapp"><td>DeepSeek App</td><td>3</td><td>6</td><td>▼ 3</td><td>1시간 50분 · 11월 3일</td></tr>
<tr data-service="grok"><td>Grok</td><td>1</td><td>2</td><td>▼ 1</td><td>1시간 4분 · 11월 10일</td></tr>
<tr data-service="grokbot"><td>Grok Bot</td><td>7</td><td>—</td><td>—</td><td>1시간 32분 · 11월 12일</td></tr>
<tr data-service="kimiapp"><td>Kimi App</td><td>10</td><td>—</td><td>—</td><td>1시간 21분 · 11월 19일</td></tr>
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
<tr data-service="junie"><td>Junie</td><td>0</td><td>0</td><td>±0</td><td>—</td></tr>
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

<!-- BEGIN RECURRENCE CHECK — review, reframe around the change, then DELETE this entire block before merge -->
_Narrative repeated vs prior months — lead with the month-over-month change or a fresh lens, then delete this block._

- ⚠️ **Hugging Face** — led a Key Insight pattern in 2 of the last 3 published months (2026-08, 2026-10) + this month (2026-11). (last month 0 → this month 1) → Reframe around the change or pick a fresh lens.
- ⚠️ **Black Forest Labs (FLUX)** — led Notable Incidents in 2 of the last 3 published months (2026-08, 2026-09) + this month (2026-11). (last month 0 → this month 3) → Reframe around the change or pick a fresh lens.

<!-- END RECURRENCE CHECK -->

<!-- BEGIN SCORE CHANGE CHECK — name the component that moved when you give a reason for a Score change, then DELETE this entire block before merge -->
_Score change by component vs last month, largest first. A figure written beside a Score change reads as its reason: it must sit on the component that moved most._

- **Black Forest Labs (FLUX)** 84 → 37 (−47): Uptime −18.7, Incidents −15.9, Recovery −15.0, Responsiveness (latency) +2.8
- **Deepgram** 50 → 78 (+28): not comparable by component — the two months score different components
- **Replicate** 76 → 49 (−27): Recovery −23.0, Incidents −8.8, Responsiveness (latency) +5.0
- **Helicone** 61 → 86 (+25): not comparable by component — the two months score different components
- **claude.ai** 80 → 62 (−18): Incidents −9.0, Uptime −5.6, Recovery −2.7
- **SpaceXSI API** 76 → 60 (−16): Recovery −18.3, Responsiveness (latency) +6.8, Incidents −4.0
- **ElevenLabs** 55 → 71 (+16): not comparable by component — the two months score different components
- **turbopuffer** 69 → 85 (+16): Recovery +8.2, Incidents +4.5, Uptime +2.6, Responsiveness (latency) +1.3
- **Grok Build (Cursor)** 43 → 58 (+15): Incidents +10.5, Responsiveness (latency) +2.5, Recovery +1.5
- **Twelve Labs** 77 → 64 (−13): Uptime −10.2, Incidents −3.7, Responsiveness (latency) +1.8, Recovery −0.3
- **Codex** 75 → 62 (−13): Recovery −8.8, Uptime −5.9, Incidents +1.4, Responsiveness (latency) +0.5
- **LangChain (LangSmith)** 72 → 84 (+12): Incidents +6.3, Responsiveness (latency) +3.8, Uptime +1.4, Recovery +0.8
- **OpenAI API** 71 → 82 (+11): Uptime +7.1, Incidents +2.4, Recovery +1.3, Responsiveness (latency) +0.5
- **Gemini API** 74 → 84 (+10): Recovery +8.3, Incidents +1.2, Responsiveness (latency) ±0
- **GroqCloud** 82 → 91 (+9): Incidents +3.0, Responsiveness (latency) +2.8, Recovery +2.5, Uptime +0.2
- **Perplexity** 83 → 90 (+7): Responsiveness (latency) +3.8, Recovery +2.1, Incidents +0.7, Uptime +0.2
- **Voyage AI** 79 → 86 (+7): Incidents +2.4, Recovery +2.0, Responsiveness (latency) +2.0, Uptime +0.2
- **Langfuse** 77 → 84 (+7): Recovery +4.0, Incidents +2.2, Uptime +0.5, Responsiveness (latency) +0.4
- **ChatGPT** 58 → 65 (+7): Incidents +4.6, Uptime +3.2, Recovery −1.0
- **Together AI** 76 → 82 (+6): Incidents +3.9, Responsiveness (latency) +3.2, Uptime −0.5, Recovery ±0
- **DeepSeek App** 83 → 89 (+6): Uptime +5.1, Incidents +3.1, Recovery −2.0
- **GitHub Copilot** 90 → 84 (−6): Incidents −7.6, Recovery +2.4, Uptime −0.3
- **Windsurf (Devin Desktop)** 100 → 94 (−6): Recovery −4.9, Incidents −0.9, Uptime ±0
- **AssemblyAI** 76 → 81 (+5): Incidents +3.6, Responsiveness (latency) +1.7, Recovery −1.1, Uptime +0.2
- **Pinecone** 77 → 72 (−5): Recovery −5.0, Responsiveness (latency) +4.9, Incidents −4.6, Uptime −0.8
- **DeepSeek API** 78 → 82 (+4): Responsiveness (latency) +5.2, Recovery −1.6, Uptime +0.9, Incidents −0.2
- **Fish Audio** 83 → 87 (+4): Responsiveness (latency) +4.2, Incidents +0.8, Uptime −0.2, Recovery ±0
- **Cerebras Inference** 87 → 90 (+3): Responsiveness (latency) +2.8, Uptime ±0, Incidents ±0, Recovery ±0
- **Kimi API** 85 → 88 (+3): Responsiveness (latency) +2.7, Uptime ±0, Incidents ±0, Recovery ±0
- **Stability AI** 84 → 87 (+3): Responsiveness (latency) +2.5, Uptime ±0, Incidents ±0, Recovery ±0
- **Modal** 96 → 93 (−3): Incidents −2.4, Recovery −0.7, Uptime +0.1
- **Amazon Bedrock** 72 → 74 (+2): Responsiveness (latency) +1.7, Incidents ±0, Recovery ±0
- **Cohere API** 88 → 90 (+2): Responsiveness (latency) +2.1, Uptime ±0, Incidents ±0, Recovery ±0
- **OpenRouter** 70 → 68 (−2): Recovery −6.8, Uptime −6.4, Incidents +6.4, Responsiveness (latency) +4.7
- **Hugging Face** 86 → 84 (−2): Recovery −4.5, Responsiveness (latency) +3.5, Incidents −0.7, Uptime −0.2
- **Runway** 75 → 73 (−2): Recovery −6.1, Responsiveness (latency) +3.1, Incidents +0.9, Uptime +0.2
- **Claude Code** 74 → 72 (−2): Recovery −1.6, Uptime −0.5, Incidents +0.4, Responsiveness (latency) −0.1
- **Claude API** 74 → 75 (+1): Incidents +0.4, Uptime −0.3, Recovery +0.2, Responsiveness (latency) −0.1
- **Mistral API** 82 → 83 (+1): Incidents +1.5, Recovery −0.8, Uptime −0.5, Responsiveness (latency) +0.2
- **Fireworks AI** 67 → 68 (+1): Responsiveness (latency) +2.3, Uptime −1.7, Incidents +0.2, Recovery ±0
- **fal.ai** 85 → 86 (+1): Responsiveness (latency) +1.2, Uptime ±0, Incidents ±0, Recovery ±0
- **Luma (Dream Machine)** 83 → 84 (+1): Responsiveness (latency) +0.7, Uptime ±0, Incidents ±0, Recovery ±0

<!-- END SCORE CHANGE CHECK -->

## Summary
<!-- BEGIN AUTO-DRAFT — review, then DELETE this entire block before merge -->
_Auto-generated narrative draft — English only; translate for the KO `<details>` block below._

- **Most reliable**: Junie (100 — zero incidents, perfect uptime)
- **Riskiest this month**: Black Forest Labs (FLUX) (37)
- **Most incidents**: Fireworks AI (72 incidents, 46h 47m downtime — 69 last month (+3))

**Recommendations**
- **Primary**: Junie or Windsurf (Devin Desktop)
- **Fallback**: Windsurf (Devin Desktop) (1h 40m avg resolution) or Modal (37m avg resolution)

**Average resolution time**: Fastest — Jina AI (12m avg). Slowest — Black Forest Labs (FLUX) (236h 19m avg).

> _Ranking language above excludes Gemini API, SpaceXSI API, Amazon Bedrock, Replicate, Grok Build (Cursor) — no official uptime, so their Score is not on the same scale and they are ranked in their own table (aiwatch-reports#106). Services excluded from the ranking entirely are named in the note above the Score table. Name any of them by hand if the month warrants it._

<!-- END AUTO-DRAFT -->

> Every score in this report is the **AIWatch Score** (0–100): one number combining uptime, incident load, recovery speed and responsiveness. Higher is better. [How it's built →](#aiwatch-score--november-2026-reliability-rankings)

- **Most reliable**:
- **Riskiest this month**:
- **High incident count, fast recovery**:
- **Watch out**:

<details>
<summary><strong>Summary in Korean</strong></summary>
<ul>
<li><strong>가장 안정적</strong>: </li>
<li><strong>이번 달 가장 위험</strong>: </li>
<li><strong>잦은 장애, 빠른 복구</strong>: </li>
<li><strong>주의 필요</strong>: </li>
</ul>
</details>

---

## Recommendations

<table class="recommendations">
<thead>
<tr><th>Use Case</th><th>Recommended</th><th>Why</th></tr>
</thead>
<tbody>
<tr><td><strong>Production-critical</strong></td><td><em>(service)</em></td><td><em>(why)</em></td></tr>
<tr><td><strong>Low latency / cost</strong></td><td><em>(service)</em></td><td><em>(why)</em></td></tr>
<tr><td><strong>Coding Agents</strong></td><td><em>(service)</em></td><td><em>(why)</em></td></tr>
<tr><td><strong>Voice / audio</strong></td><td><em>(service)</em></td><td><em>(why)</em></td></tr>
<!-- General purpose: pick among the major first-party LLM APIs (OpenAI API, Claude API, Gemini API,
     Mistral API), not open-model inference platforms or routers (Fireworks AI, Together AI, Groq Cloud,
     OpenRouter). If none of them reaches Good, pick the best of them and say so in Why rather than
     reaching outside the set. -->
<tr><td><strong>General purpose</strong></td><td><em>(service)</em></td><td><em>(why)</em></td></tr>
</tbody>
</table>

---

## Key Insight

November 2026 showed a clear divide: Junie, Windsurf (Devin Desktop), and Modal remained highly stable, while Black Forest Labs (FLUX) (37) experienced the most challenges. 36 out of 51 services recorded at least one incident, with a combined downtime of 1487h 36m.

- **Pattern 1**:
- **Pattern 2**:
- **Pattern 3**:

<details>
<summary><strong>Key Insight in Korean</strong></summary>
<p><!-- Opening narrative in Korean --></p>
<ul>
<li><strong>패턴 1</strong>: </li>
<li><strong>패턴 2</strong>: </li>
<li><strong>패턴 3</strong>: </li>
</ul>
</details>

![Daily Service Status](../assets/2026-11/uptime-heatmap.svg)

---

## 3-Month Trend

AIWatch Score direction over the last 3 months (2026-09 → 2026-11). The lines plot each service's composite Score. **Notable Movers** below are NOT ranked by these lines — a service earns its place, and its order, by the largest change on *any* of three axes (Score, recovery time, or total downtime), which is why one with a small Score move can top the list on a downtime swing the chart cannot show.

![AIWatch Score 3-month trend](../assets/2026-11/trend-chart.svg)

### Notable Movers

*The 5 services whose **Score, recovery time (MTTR), or total downtime** changed most over the window (ranked by the largest single change, not a fixed threshold). The metric in **bold** is the change that ranked each service here; 🔺 / 🔻 mark whether that headline metric improved or worsened — so a service can show a small Score gain yet land here, and read 🔻, because its downtime regressed.*

- 🔻 **Black Forest Labs (FLUX)** — Score 70 → 84 → 37 (−33) · **MTTR 13h 23m → — → 236h 19m (+222h 56m)** · downtime 26h 46m → — → 472h 37m (+445h 51m)
- 🔺 **Hugging Face** — Score 66 → 86 → 84 (+18) · **MTTR 71h 54m → — → 2h 16m (−69h 38m)** · downtime 149h 6m → — → 2h 16m (−146h 50m)
- 🔻 **claude.ai** — Score 78 → 80 → 62 (−16) · **MTTR 1h 11m → 1h 14m → 44h 28m (+43h 17m)** · downtime 10h 35m → 16h 4m → 311h 14m (+300h 39m)
- 🔻 **Grok Build (Cursor)** — Score 64 → 43 → 58 (−6) · **MTTR 1h 22m → 1h 56m → 25h 48m (+24h 26m)** · downtime 27h 21m → 40h 30m → 180h 37m (+153h 16m)
- 🔻 **OpenRouter** — Score 78 → 70 → 68 (−10) · **MTTR 1h 37m → 9h 31m → 23h 3m (+21h 26m)** · downtime 4h 50m → 47h 37m → 23h 3m (+18h 13m)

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
| 3 | Modal | 93 | Excellent | Platform | 7 incidents, avg 37m over 5 |
| 4 | GroqCloud | 91 | Excellent | Official | Zero incidents, 100.00% uptime — lost 9 points on Responsiveness (latency) |
| 5= | Cohere API | 90 | Excellent | Official | Zero incidents, 100.00% uptime — lost 10 points on Responsiveness (latency) |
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
| 23= | OpenAI API | 82 | Good | Official | 5 incidents, avg 57m |
| 23= | Together AI | 82 | Good | Platform | 14 incidents |
| 23= | DeepSeek API | 82 | Good | Official | 3 incidents, avg 55m |
| 26 | AssemblyAI | 81 | Good | Official | 2 incidents, avg 1h 16m over 1 |
| 27 | Deepgram | 78 | Good | Official | 8 incidents, avg 2h 10m |
| 28 | Jina AI | 77 | Good | Official | 45 incidents, fast recovery (avg 12m over 36) |
| 29 | Claude API | 75 | Good | Official | 9 incidents, avg 45m |
| 30 | Runway | 73 | Fair | Official | 4 incidents, avg 7h 17m |
| 31= | Pinecone | 72 | Fair | Official | 4 incidents, avg 7h 53m |
| 31= | Claude Code | 72 | Fair | Official | 8 incidents, avg 1h 5m |
| 33 | ElevenLabs | 71 | Fair | Official | 9 incidents, avg 4h 53m over 7 |
| 34= | Fireworks AI | 68 | Fair | Official | 72 incidents, avg 48m over 58 |
| 34= | OpenRouter | 68 | Fair | Official | 4 incidents, avg 23h 3m over 1 |
| 36 | ChatGPT | 65 | Fair | Official | 15 incidents, avg 5h 11m over 14 |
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
<tr><td>Cohere API</td><td>100.00%</td></tr>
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
| Cohere API | 169 ms | 0.55 |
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
| 14 | Cohere API | 212 |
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


<!-- BEGIN AUTO-DRAFT (Status Source Changes) — hand-filled from write-monthly-report step 1.5. Fill it and delete both fences, or delete this whole block (heading and rule included) when no status source changed this month. -->
## Status Source Changes

<!-- Name each provider-side move (from → to), checked against the service's own pre-move config, not the issue title, and any switch AIWatch made to the page it reads for a service. For each move that changed a figure in this report — lost official uptime, a different ranking table, a gap in incident coverage — say what changed and link that table. A Score that changed scale gets its component breakdown. -->

---
<!-- END AUTO-DRAFT (Status Source Changes) -->

## Incident Summary

> **Reading the count column**: The count is how many incidents a provider published for that service. Granularity differs — Anthropic posts a separate incident per model ("Elevated errors for Claude Opus 4.7"), and Together AI's status page tracks each model as its own component — so both show higher totals than providers that post one incident per event. Higher count ≠ lower reliability; adjust for granularity before comparing across providers. A Platform-source service can also carry **reconstructed** entries, counted one per (component, downtime day) instead of one per event. They count toward Inc and Downtime, but carry no recovery time, so they are left out of the Longest and Avg Resolution columns. A month mixing the two is not continuous with earlier months. Entries that overlap in time form one impact window, and Longest is the longest window. Where Avg Resolution reads "… over N", the average is taken over N impact windows, not over every entry. Full rules: [How AIWatch Works → Incident counting](https://ai-watch.dev/methodology#incidents).
>
> **Longest and Avg Resolution read "—" for Together AI and Fish Audio.** Every entry for these services this month is reconstructed, so none carries a recovery time.
>
> <!-- Cycle-specific data notes (excluded incidents, anomalies) go here. -->

<table>
<thead>
<tr><th>Service</th><th>Inc</th><th>Downtime (longest)</th><th class="hide-mobile">Longest</th><th class="hide-mobile">Avg Resolution</th></tr>
</thead>
<tbody>
<tr><td>Black Forest Labs (FLUX)</td><td>3</td><td>472h 37m (383h 21m)</td><td class="hide-mobile">383h 21m</td><td class="hide-mobile">236h 19m over 2</td></tr>
<tr><td>claude.ai</td><td>15</td><td>311h 14m (164h 35m)</td><td class="hide-mobile">164h 35m</td><td class="hide-mobile">44h 28m over 7</td></tr>
<tr><td>Grok Build (Cursor)</td><td>8</td><td>180h 37m (150h 53m)</td><td class="hide-mobile">150h 53m</td><td class="hide-mobile">25h 48m over 7</td></tr>
<tr><td>ChatGPT</td><td>15</td><td>72h 40m (29h 49m)</td><td class="hide-mobile">29h 49m</td><td class="hide-mobile">5h 11m over 14</td></tr>
<tr><td>Replicate</td><td>6</td><td>69h 50m (45h 11m)</td><td class="hide-mobile">45h 11m</td><td class="hide-mobile">13h 58m over 5</td></tr>
<tr><td>Fireworks AI</td><td>72</td><td>46h 47m (20h 6m)</td><td class="hide-mobile">20h 6m</td><td class="hide-mobile">48m over 58</td></tr>
<tr><td>Codex</td><td>4</td><td>40h 12m (21h 41m)</td><td class="hide-mobile">21h 41m</td><td class="hide-mobile">10h 3m</td></tr>
<tr><td>ElevenLabs</td><td>9</td><td>34h 13m (23h 47m)</td><td class="hide-mobile">23h 47m</td><td class="hide-mobile">4h 53m over 7</td></tr>
<tr><td>Twelve Labs</td><td>23</td><td>31h 56m (19h 11m)</td><td class="hide-mobile">19h 11m</td><td class="hide-mobile">1h 36m over 20</td></tr>
<tr><td>Pinecone</td><td>4</td><td>31h 30m (24h 42m)</td><td class="hide-mobile">24h 42m</td><td class="hide-mobile">7h 53m</td></tr>
<tr><td>Runway</td><td>4</td><td>29h 7m (15h 5m)</td><td class="hide-mobile">15h 5m</td><td class="hide-mobile">7h 17m</td></tr>
<tr><td>Together AI</td><td>14</td><td>28h 22m</td><td class="hide-mobile">—</td><td class="hide-mobile">—</td></tr>
<tr><td>OpenRouter</td><td>4</td><td>23h 3m (23h 3m)</td><td class="hide-mobile">23h 3m</td><td class="hide-mobile">23h 3m over 1</td></tr>
<tr><td>Deepgram</td><td>8</td><td>17h 20m (6h 33m)</td><td class="hide-mobile">6h 33m</td><td class="hide-mobile">2h 10m</td></tr>
<tr><td>SpaceXSI API</td><td>1</td><td>13h 56m (13h 56m)</td><td class="hide-mobile">13h 56m</td><td class="hide-mobile">13h 56m</td></tr>
<tr><td>Kimi Code</td><td>24</td><td>13h 48m (7h 41m)</td><td class="hide-mobile">7h 41m</td><td class="hide-mobile">1h 15m over 11</td></tr>
<tr><td>Claude Code</td><td>8</td><td>8h 41m (2h 29m)</td><td class="hide-mobile">2h 29m</td><td class="hide-mobile">1h 5m</td></tr>
<tr><td>Jina AI</td><td>45</td><td>7h 11m (1h)</td><td class="hide-mobile">1h</td><td class="hide-mobile">12m over 36</td></tr>
<tr><td>Grok Bot</td><td>7</td><td>7h 10m (1h 32m)</td><td class="hide-mobile">1h 32m</td><td class="hide-mobile">1h 1m</td></tr>
<tr><td>GitHub Copilot</td><td>10</td><td>6h 58m (1h 17m)</td><td class="hide-mobile">1h 17m</td><td class="hide-mobile">42m</td></tr>
<tr><td>Claude API</td><td>9</td><td>6h 43m (2h 29m)</td><td class="hide-mobile">2h 29m</td><td class="hide-mobile">45m</td></tr>
<tr><td>OpenAI API</td><td>5</td><td>4h 43m (2h 21m)</td><td class="hide-mobile">2h 21m</td><td class="hide-mobile">57m</td></tr>
<tr><td>Modal</td><td>7</td><td>3h 38m (2h 5m)</td><td class="hide-mobile">2h 5m</td><td class="hide-mobile">37m over 5</td></tr>
<tr><td>Speechmatics</td><td>2</td><td>3h 4m (2h 1m)</td><td class="hide-mobile">2h 1m</td><td class="hide-mobile">1h 32m</td></tr>
<tr><td>DeepSeek App</td><td>3</td><td>2h 59m (1h 50m)</td><td class="hide-mobile">1h 50m</td><td class="hide-mobile">1h</td></tr>
<tr><td>DeepSeek API</td><td>3</td><td>2h 46m (1h 50m)</td><td class="hide-mobile">1h 50m</td><td class="hide-mobile">55m</td></tr>
<tr><td>Mistral API</td><td>2</td><td>2h 42m (2h 42m)</td><td class="hide-mobile">2h 42m</td><td class="hide-mobile">2h 42m over 1</td></tr>
<tr><td>Kimi App</td><td>10</td><td>2h 40m (1h 21m)</td><td class="hide-mobile">1h 21m</td><td class="hide-mobile">20m over 8</td></tr>
<tr><td>Cerebras Inference</td><td>2</td><td>2h 35m (2h 34m)</td><td class="hide-mobile">2h 34m</td><td class="hide-mobile">1h 18m</td></tr>
<tr><td>Hugging Face</td><td>1</td><td>2h 16m (2h 16m)</td><td class="hide-mobile">2h 16m</td><td class="hide-mobile">2h 16m</td></tr>
<tr><td>Fish Audio</td><td>3</td><td>1h 58m</td><td class="hide-mobile">—</td><td class="hide-mobile">—</td></tr>
<tr><td>Windsurf (Devin Desktop)</td><td>1</td><td>1h 40m (1h 40m)</td><td class="hide-mobile">1h 40m</td><td class="hide-mobile">1h 40m</td></tr>
<tr><td>AssemblyAI</td><td>2</td><td>1h 16m (1h 16m)</td><td class="hide-mobile">1h 16m</td><td class="hide-mobile">1h 16m over 1</td></tr>
<tr><td>Grok</td><td>1</td><td>1h 4m (1h 4m)</td><td class="hide-mobile">1h 4m</td><td class="hide-mobile">1h 4m</td></tr>
<tr><td>LangChain (LangSmith)</td><td>1</td><td>20m (20m)</td><td class="hide-mobile">20m</td><td class="hide-mobile">20m</td></tr>
<tr><td>Voyage AI</td><td>1</td><td>—</td><td class="hide-mobile">—</td><td class="hide-mobile">—</td></tr>
</tbody>
</table>

**Zero incidents (14 services):** Gemini API, Amazon Bedrock, Azure OpenAI, Cohere API, GroqCloud, Perplexity, Kimi API, fal.ai, turbopuffer, Stability AI, Helicone, Langfuse, Luma (Dream Machine), Junie — confirmed via their status-page incident feeds.

**Stale source (1 service):** Character.AI — AIWatch can no longer read its incident feed, which is frozen at the last reachable fetch. The incident count covers only the window up to that cutoff, not the full month, so treat it as a floor rather than a verified picture. A frozen feed also removes the service from the Score ranking.

---

## Notable Incidents

<!-- BEGIN AUTO-DRAFT (Notable Incidents) — review, adapt into the entries below, then DELETE this entire block before merge -->
_Auto-generated retrospective draft (gemma) — review for accuracy, adapt, then delete this block._

### 1. LangSmith experiencing downtime due to Postgres saturation
**Affected**: LangChain (LangSmith)
**Duration**: ongoing

The service experienced downtime caused by Postgres saturation and remains under monitoring.

### 2. Europe reduced model set
**Affected**: Black Forest Labs (FLUX), Europe
**Duration**: 15d 23h

Users in Europe faced a reduced availability of models for nearly sixteen days.

### 3. Claude for Microsoft 365 add-in missing for some users
**Affected**: claude.ai
**Duration**: 6d 21h

A significant portion of users were unable to access the Microsoft 365 add-in.

### 4. Europe compute outage
**Affected**: Black Forest Labs (FLUX), Europe
**Duration**: 3d 17h

A critical compute outage impacted service availability in the European region.

### 5. Some users unable to sign up with Apple on the Claude iOS app
**Affected**: claude.ai
**Duration**: 2d 13h

Apple authentication for new user sign-ups on the iOS application was disrupted.

### 6. Unable to start new Workspace Agent runs
**Affected**: ChatGPT
**Duration**: 9h 43m

A critical issue prevented the initiation of new Workspace Agent runs.

<!-- END AUTO-DRAFT (Notable Incidents) -->

<!-- Top 5-6 notable incidents — the report's main narrative content. Place this
     section in the narrative cluster (Incident Summary → Notable Incidents →
     Observations) that follows the metrics cluster (Score → 30-Day Uptime →
     API Response Time → Detection & RTT Degradation). Each entry: title with key duration,
     affected component(s), and a short prose paragraph that explains scope +
     remediation/mitigation.
     Each entry must describe the ACTUAL EVENT — pull the real title / root cause from the archive's
     incidentList (what broke, which component, the provider's own wording), NOT just "downtime was N
     hours". And verify it is a genuine availability incident (see AUTHORING SELF-CHECK #3): if the
     longest "incident" is a usage-limits / policy advisory, say so and do not frame it as an outage. -->

### 1. [Title]
**Affected**: <!-- Include region if applicable: e.g., "SpaceXSI API — EU (eu-west-1)" -->
**Duration**:

<!-- Description -->

---

## Observations

<!-- BEGIN AUTO-DRAFT (Observations) — review, adapt into the bullets below, then DELETE this entire block before merge -->
_Auto-generated retrospective draft (gemma) — review, adapt into prescriptive bullets, then delete this block._

- Avoid Kimi Code for production workloads due to its unstable reliability score of 30.
- Treat claude.ai as a high-risk service for critical integrations given its exceptionally long average recovery time.
- Implement aggressive retry logic and fallback mechanisms when using ChatGPT or Cursor due to high recovery durations.
- Prefer Modal or Together AI for latency-sensitive or mission-critical production environments.

<!-- END AUTO-DRAFT (Observations) -->

**This month's** per-service resilience deltas — what each service's data *newly* argues for. The evergreen, month-to-month-stable patterns (per-model monitoring, Voice-Agent isolation, key rotation, retry-timeout tuning, failover mechanics) live once in **[Resilience Patterns](../resilience/)** — link there, don't re-explain them. Each bullet ties THIS month's failure mode to the relevant pattern and adds only what's new.

<!-- ROLE BOUNDARY — this section vs its neighbours (they blur; keep each to its ONE job):
     • Recommendations   = the PICKS TABLE — WHO to use per use case. Only place for picks.
     • Notable Incidents = the EVENT — what happened + why it mattered. DESCRIBE; do not prescribe.
     • Incident Summary note = how to READ the counts (granularity; count ≠ reliability). Only home for that.
     • ../resilience/ (Resilience Patterns) = the EVERGREEN, structural how-to-build guidance that holds
       every month (per-model monitoring, Voice-Agent isolation, Gemini key rotation + dual monitoring,
       fail over on your own tolerance, not the average recovery, coding-agent auto-failover). Stated ONCE there — do NOT re-lecture
       it monthly; that cross-month repetition is exactly what this split fixes. New evergreen pattern? Add it
       to that page, not here — following the MAINTENANCE curation rules at the top of ../resilience/
       (evergreen + high-value only, one pattern per failure-mode, prune stale bullets on edit).
     • Observations (here) = THIS MONTH'S DELTA only — the specific failure mode the month surfaced, tied to
       the relevant Resilience pattern with a link. The only home for the month's actionable advice, so Notable
       Incidents stays descriptive (don't end an incident with "keep a fallback" — put the delta here + link).
     THE TEST for a bullet: would it read identically next month? If yes, it's evergreen — move it to
     ../resilience/ and link. Every bullet must carry a DATE-TIED fact (this month X's worst was a 27h Y; a
     single 72h Z) and point at the pattern, not restate the architecture. A partial-month / withheld-Score
     CAVEAT (e.g. a service whose status source went dark mid-month) is a legitimate month-specific bullet too. -->


- **[Service]**: <!-- THIS month's date-tied failure fact (e.g. "its worst incident was a 27h streaming-STT degradation; p75 the highest probed"), DEEP-linked to the relevant Resilience pattern ([Resilience → Deepgram](../resilience/#deepgram)). Do NOT re-explain the evergreen pattern — link it. -->
- **[Service]**: <!-- 2-4 bullets total; only services whose THIS-MONTH data yields a new lesson. If a service's story is unchanged from a prior report, omit it (the pattern already lives in ../resilience/). -->
<!-- A partial-month / withheld-Score CAVEAT bullet (e.g. a service whose status source went dark: why its Score is absent + how to read
     its partial-month counts) belongs here too — it's month-specific and not an evergreen pattern. -->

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

#### 3. [CVE-2026-88066: Claude Desktop is Anthropic's desktop application for interacting with Claude.](https://nvd.nist.gov/vuln/detail/CVE-2026-88066) · `high`
- **Source:** NVD
- **Affected:** Claude Desktop
- **Detected:** 2026-11-03

#### 4. [CVE-2026-88968: Claude Code is an agentic coding tool.](https://nvd.nist.gov/vuln/detail/CVE-2026-88968) · `high`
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
