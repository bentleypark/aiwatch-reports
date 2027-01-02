---
layout: page
title: "December 2026 AI Reliability Report"
description: "Monthly reliability report for 57 AI services including OpenAI, Anthropic Claude, Gemini, Amazon Bedrock, Pinecone, and more. Uptime, incidents, and AIWatch Score rankings."
date: 2027-01-02
image: /assets/2026-12/og.png
published: false
---

> **Source**: [ai-watch.dev](https://ai-watch.dev) — Real-time AI service status monitoring
> **Period**: December 1–31, 2026
> **Published**: {{ page.date | date: "%B %Y" }}
> **Services monitored**: 57 — 17 LLM APIs, 10 inference & infra, 7 coding agents, 6 AI apps, 5 voice & transcription, 3 observability, 3 app builders, 2 search, 2 video, 2 image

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
<tr><th>Dec</th><th>Nov</th><th>Change</th></tr>
</thead>
<tbody>
<tr data-service="chatgpt"><td>ChatGPT</td><td>18</td><td>14</td><td>▲ 4</td><td>31h 32m (overlapping incidents)</td></tr>
<tr data-service="claudeai"><td>claude.ai</td><td>8</td><td>15</td><td>▼ 7</td><td>46h 43m · 19 December</td></tr>
<tr data-service="deepseekapp"><td>DeepSeek App</td><td>7</td><td>3</td><td>▲ 4</td><td>41m · 29 December</td></tr>
<tr data-service="grok"><td>Grok</td><td>3</td><td>1</td><td>▲ 2</td><td>2h 34m · 25 December</td></tr>
<tr data-service="grokbot"><td>Grok Bot</td><td>8</td><td>7</td><td>▲ 1</td><td>5h 13m · 28 December</td></tr>
<tr data-service="kimiapp"><td>Kimi App</td><td>0</td><td>10</td><td>▼ 10</td><td>—</td></tr>
</tbody>
</table>

**Coding agents**

<table class="numeric-table label-first glance-table">
<thead>
<tr><th rowspan="2">Service</th><th colspan="3">Incidents</th><th rowspan="2">Longest incident (duration · start date)</th></tr>
<tr><th>Dec</th><th>Nov</th><th>Change</th></tr>
</thead>
<tbody>
<tr data-service="claudecode"><td>Claude Code</td><td>4</td><td>8</td><td>▼ 4</td><td>1h 53m · 27 December</td></tr>
<tr data-service="codex"><td>Codex</td><td>7</td><td>4</td><td>▲ 3</td><td>70h 28m · 4 December</td></tr>
<tr data-service="copilot"><td>GitHub Copilot</td><td>4</td><td>10</td><td>▼ 6</td><td>59m · 10 December</td></tr>
<tr data-service="cursor"><td>Grok Build (Cursor)</td><td>8</td><td>8</td><td>no change</td><td>5h 13m · 28 December</td></tr>
<tr data-service="junie"><td>Junie</td><td>2</td><td>0</td><td>▲ 2</td><td>45m · 18 December</td></tr>
<tr data-service="kimicode"><td>Kimi Code</td><td>0</td><td>24</td><td>▼ 24</td><td>—</td></tr>
<tr data-service="windsurf"><td>Windsurf (Devin Desktop)</td><td>0</td><td>1</td><td>▼ 1</td><td>—</td></tr>
</tbody>
</table>

**App builders**

<table class="numeric-table label-first glance-table">
<thead>
<tr><th rowspan="2">Service</th><th colspan="3">Incidents</th><th rowspan="2">Longest incident (duration · start date)</th></tr>
<tr><th>Dec</th><th>Nov</th><th>Change</th></tr>
</thead>
<tbody>
<tr data-service="aistudio"><td>AI Studio</td><td>0</td><td>—</td><td>new</td><td>—</td></tr>
<tr data-service="lovable"><td>Lovable</td><td>4</td><td>—</td><td>new</td><td>1h 6m · 1 December</td></tr>
<tr data-service="v0"><td>v0</td><td>0</td><td>—</td><td>new</td><td>—</td></tr>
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
<tr><th>12월</th><th>11월</th><th>11월 대비</th></tr>
</thead>
<tbody>
<tr data-service="chatgpt"><td>ChatGPT</td><td>18</td><td>14</td><td>▲ 4</td><td>31시간 32분 (겹친 장애 합산)</td></tr>
<tr data-service="claudeai"><td>claude.ai</td><td>8</td><td>15</td><td>▼ 7</td><td>46시간 43분 · 12월 19일</td></tr>
<tr data-service="deepseekapp"><td>DeepSeek App</td><td>7</td><td>3</td><td>▲ 4</td><td>41분 · 12월 29일</td></tr>
<tr data-service="grok"><td>Grok</td><td>3</td><td>1</td><td>▲ 2</td><td>2시간 34분 · 12월 25일</td></tr>
<tr data-service="grokbot"><td>Grok Bot</td><td>8</td><td>7</td><td>▲ 1</td><td>5시간 13분 · 12월 28일</td></tr>
<tr data-service="kimiapp"><td>Kimi App</td><td>0</td><td>10</td><td>▼ 10</td><td>—</td></tr>
</tbody>
</table>
<p><strong>코딩 에이전트</strong></p>
<table class="numeric-table label-first glance-table">
<thead>
<tr><th rowspan="2">서비스</th><th colspan="3">장애 건수</th><th rowspan="2">가장 긴 장애 (지속 시간 · 시작일)</th></tr>
<tr><th>12월</th><th>11월</th><th>11월 대비</th></tr>
</thead>
<tbody>
<tr data-service="claudecode"><td>Claude Code</td><td>4</td><td>8</td><td>▼ 4</td><td>1시간 53분 · 12월 27일</td></tr>
<tr data-service="codex"><td>Codex</td><td>7</td><td>4</td><td>▲ 3</td><td>70시간 28분 · 12월 4일</td></tr>
<tr data-service="copilot"><td>GitHub Copilot</td><td>4</td><td>10</td><td>▼ 6</td><td>59분 · 12월 10일</td></tr>
<tr data-service="cursor"><td>Grok Build (Cursor)</td><td>8</td><td>8</td><td>변동 없음</td><td>5시간 13분 · 12월 28일</td></tr>
<tr data-service="junie"><td>Junie</td><td>2</td><td>0</td><td>▲ 2</td><td>45분 · 12월 18일</td></tr>
<tr data-service="kimicode"><td>Kimi Code</td><td>0</td><td>24</td><td>▼ 24</td><td>—</td></tr>
<tr data-service="windsurf"><td>Windsurf (Devin Desktop)</td><td>0</td><td>1</td><td>▼ 1</td><td>—</td></tr>
</tbody>
</table>
<p><strong>앱 빌더</strong></p>
<table class="numeric-table label-first glance-table">
<thead>
<tr><th rowspan="2">서비스</th><th colspan="3">장애 건수</th><th rowspan="2">가장 긴 장애 (지속 시간 · 시작일)</th></tr>
<tr><th>12월</th><th>11월</th><th>11월 대비</th></tr>
</thead>
<tbody>
<tr data-service="aistudio"><td>AI Studio</td><td>0</td><td>—</td><td>새로 추가</td><td>—</td></tr>
<tr data-service="lovable"><td>Lovable</td><td>4</td><td>—</td><td>새로 추가</td><td>1시간 6분 · 12월 1일</td></tr>
<tr data-service="v0"><td>v0</td><td>0</td><td>—</td><td>새로 추가</td><td>—</td></tr>
</tbody>
</table>
<p><strong>더 보기</strong></p>
<ul>
<li>쓰는 도구에 문제가 있었는지: <a href="#incident-summary">Incident Summary</a></li>
<li>큰 장애: <a href="#notable-incidents">Notable Incidents</a></li>
<li>서비스 고르기: <a href="#recommendations">Recommendations</a></li>
</ul>
</details>

<!-- BEGIN SCORE CHANGE CHECK — name the component that moved when you give a reason for a Score change, then DELETE this entire block before merge -->
_Score change by component vs last month, largest first. A figure written beside a Score change reads as its reason: it must sit on the component that moved most._

- **Luma (Dream Machine)** 84 → 21 (−63): Uptime −40.0, Recovery −15.0, Incidents −8.2, Responsiveness (latency) +0.3
- **Black Forest Labs (FLUX)** 37 → 87 (+50): Uptime +18.7, Incidents +15.9, Recovery +15.0, Responsiveness (latency) +0.2
- **Replicate** 49 → 82 (+33): Recovery +23.0, Incidents +8.8, Responsiveness (latency) +0.8
- **Deepgram** 78 → 50 (−28): Uptime −22.9, Recovery −4.1, Incidents −0.8, Responsiveness (latency) +0.1
- **Mistral API** 83 → 59 (−24): Recovery −10.0, Uptime −8.3, Incidents −4.8, Responsiveness (latency) −0.2
- **claude.ai** 62 → 81 (+19): Incidents +12.1, Uptime +5.7, Recovery +0.7
- **Voyage AI** 86 → 71 (−15): not comparable by component — the two months score different components
- **Kimi App** 85 → 100 (+15): Incidents +12.3, Uptime +2.0, Recovery +0.9
- **Codex** 62 → 76 (+14): Recovery +11.3, Uptime +2.2, Responsiveness (latency) +1.2, Incidents −0.6
- **Runway** 73 → 84 (+11): Recovery +8.8, Incidents +2.1, Uptime −0.2, Responsiveness (latency) +0.1
- **OpenAI API** 82 → 72 (−10): Recovery −4.9, Incidents −4.3, Uptime −2.3, Responsiveness (latency) +1.2
- **SpaceXSI API** 60 → 69 (+9): Recovery +10.8, Incidents −3.2, Responsiveness (latency) +0.7
- **Pinecone** 72 → 81 (+9): Incidents +5.4, Recovery +2.8, Uptime +1.0, Responsiveness (latency) +0.1
- **Twelve Labs** 64 → 72 (+8): Uptime +10.0, Incidents −2.1, Recovery −0.5, Responsiveness (latency) −0.1
- **OpenRouter** 68 → 75 (+7): Recovery +9.4, Incidents −1.3, Uptime −1.2, Responsiveness (latency) +0.4
- **Claude Code** 72 → 79 (+7): Incidents +4.7, Recovery +1.1, Uptime +0.6, Responsiveness (latency) +0.3
- **GitHub Copilot** 84 → 91 (+7): Incidents +7.6, Recovery −0.3, Uptime −0.1
- **Claude API** 75 → 81 (+6): Incidents +5.2, Responsiveness (latency) +0.3, Uptime +0.3, Recovery ±0
- **Fireworks AI** 68 → 74 (+6): Responsiveness (latency) +2.3, Uptime +2.2, Incidents +1.6, Recovery −0.1
- **Hugging Face** 84 → 90 (+6): Recovery +4.5, Incidents +0.7, Uptime +0.2, Responsiveness (latency) +0.1
- **turbopuffer** 85 → 79 (−6): Recovery −3.4, Incidents −2.4, Uptime −0.3, Responsiveness (latency) +0.2
- **Grok Build (Cursor)** 58 → 52 (−6): Incidents −4.8, Recovery −0.5, Responsiveness (latency) −0.2
- **Windsurf (Devin Desktop)** 94 → 100 (+6): Recovery +4.9, Incidents +0.9, Uptime ±0
- **LangChain (LangSmith)** 84 → 89 (+5): Incidents +2.4, Recovery +1.2, Responsiveness (latency) +0.5, Uptime +0.4
- **Junie** 100 → 95 (−5): Recovery −2.7, Incidents −1.9, Uptime −0.6
- **ElevenLabs** 71 → 75 (+4): Incidents +4.8, Recovery −2.2, Uptime +1.2, Responsiveness (latency) −0.2
- **AssemblyAI** 81 → 77 (−4): Recovery −2.5, Incidents −0.9, Uptime −0.7, Responsiveness (latency) +0.3
- **Together AI** 82 → 85 (+3): Responsiveness (latency) +1.2, Uptime +0.9, Incidents +0.6, Recovery ±0
- **Langfuse** 84 → 81 (−3): Incidents −2.4, Recovery −0.6, Responsiveness (latency) −0.1, Uptime ±0
- **ChatGPT** 65 → 67 (+2): Incidents +3.9, Uptime −3.4, Recovery +1.9
- **Gemini API** 84 → 85 (+1): Responsiveness (latency) +0.8, Incidents ±0, Recovery ±0
- **Cohere** 90 → 91 (+1): Responsiveness (latency) +0.8, Uptime ±0, Incidents ±0, Recovery ±0
- **GroqCloud** 91 → 92 (+1): Responsiveness (latency) +0.8, Uptime ±0, Incidents ±0, Recovery ±0
- **Cerebras Inference** 90 → 89 (−1): Incidents −0.7, Recovery −0.3, Responsiveness (latency) +0.3, Uptime ±0
- **DeepSeek API** 82 → 83 (+1): Recovery +2.0, Incidents −1.2, Uptime +0.2, Responsiveness (latency) ±0
- **Fish Audio** 87 → 88 (+1): Responsiveness (latency) +0.4, Uptime +0.3, Incidents ±0, Recovery ±0
- **fal.ai** 86 → 87 (+1): Responsiveness (latency) +0.7, Uptime ±0, Incidents ±0, Recovery ±0
- **Jina AI** 77 → 78 (+1): Uptime +0.5, Responsiveness (latency) +0.3, Incidents ±0, Recovery ±0
- **Helicone** 86 → 85 (−1): Responsiveness (latency) −0.2, Uptime ±0, Incidents ±0, Recovery ±0
- **DeepSeek App** 89 → 90 (+1): Recovery +1.1, Incidents −0.7, Uptime +0.1

<!-- END SCORE CHANGE CHECK -->

## Summary
<!-- BEGIN AUTO-DRAFT — review, then DELETE this entire block before merge -->
_Auto-generated narrative draft — English only; translate for the KO `<details>` block below._

- **Most reliable**: Kimi App, Windsurf (Devin Desktop) (100 — zero incidents, perfect uptime)
- **Riskiest this month**: Luma (Dream Machine) (21)
- **Most incidents**: Jina AI (54 incidents, 10h 58m downtime — 45 last month (+9))

**Recommendations**
- **Primary**: Kimi App or Windsurf (Devin Desktop)
- **Fallback**: Modal (14m avg resolution) or GroqCloud

**Average resolution time**: Fastest — Cerebras Inference (5m avg). Slowest — Perplexity (249h 50m avg).

> _Ranking language above excludes Gemini API, SpaceXSI API, Amazon Bedrock, Replicate, Voyage AI, Grok Build (Cursor) — no official uptime, so their Score is not on the same scale and they are ranked in their own table (aiwatch-reports#106). Services excluded from the ranking entirely are named in the note above the Score table. Name any of them by hand if the month warrants it._

<!-- END AUTO-DRAFT -->

> Every score in this report is the **AIWatch Score** (0–100): one number combining uptime, incident load, recovery speed and responsiveness. Higher is better. [How it's built →](#aiwatch-score--december-2026-reliability-rankings)

- **Most reliable**:
- **Riskiest this month**:
- **Watch out**:

<details>
<summary><strong>Summary in Korean</strong></summary>
<ul>
<li><strong>가장 안정적</strong>: </li>
<li><strong>이번 달 가장 위험</strong>: </li>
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

December 2026 showed a clear divide: Kimi App, Windsurf (Devin Desktop), and Junie remained highly stable, while Luma (Dream Machine) (21) experienced the most challenges. 37 out of 57 services recorded at least one incident, with a combined downtime of 861h 34m.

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

![Daily Service Status](../assets/2026-12/uptime-heatmap.svg)

---

## 3-Month Trend

AIWatch Score direction over the last 3 months (2026-10 → 2026-12). The lines plot each service's composite Score. **Notable Movers** below are NOT ranked by these lines — a service earns its place, and its order, by the largest change on *any* of three axes (Score, recovery time, or total downtime), which is why one with a small Score move can top the list on a downtime swing the chart cannot show.

![AIWatch Score 3-month trend](../assets/2026-12/trend-chart.svg)

### Notable Movers

*The 5 services whose **Score, recovery time (MTTR), or total downtime** changed most over the window (ranked by the largest single change, not a fixed threshold). 🔺 / 🔻 mark whether the change that ranked each service here improved or worsened. Where the three metrics move in different directions, that change is in **bold** — so a service can show a small Score gain yet land here, and read 🔻, because its downtime regressed.*

- 🔻 **Perplexity** — Score 83 → 90 → 90 (+7) · **MTTR 37m → — → 249h 50m (+249h 13m)** · downtime 37m → — → 249h 50m (+249h 13m)
- 🔻 **Codex** — Score 75 → 62 → 76 (+1) · MTTR 3h 32m → 10h 3m → 13h 40m (+10h 8m) · **downtime 21h 12m → 40h 12m → 95h 39m (+74h 27m)**
- 🔻 **Luma (Dream Machine)** — Score 83 → 84 → 21 (−62) · MTTR — → — → 78h · downtime — → — → 78h
- 🔺 **SpaceXSI API** — Score 76 → 60 → 69 (−7) · **MTTR — → 13h 56m → 1h 9m (−12h 47m)** · downtime — → 13h 56m → 4h 36m (−9h 20m)
- 🔻 **Mistral API** — Score 84 → 83 → 59 (−25) · MTTR 52m → 2h 42m → 12h 49m (+11h 57m) · downtime 3h 26m → 2h 42m → 51h 15m (+47h 49m)

---


## AIWatch Score — December 2026 Reliability Rankings

**AIWatch Score (0–100)** is designed to answer one question:

> *"Which AI service is safest to rely on in production?"*

Combines four components — Uptime (40%), Incident affected days (25%), Recovery speed (15%), Responsiveness (20%, the p50 RTT + stability figures shown under [Responsiveness Inputs](#responsiveness-inputs-score-component)). The separate [API Response Time — Monthly p75](#api-response-time--monthly-p75) table is a network-latency reference that does *not* feed the Score; full breakdown of weights, fallbacks, and penalties is in [About This Report → AIWatch Score](#about-this-report). [How it's calculated →](https://ai-watch.dev/methodology#score)

*47 of 57 services ranked — 41 in the table below, 6 with no official uptime ranked separately under it. **Azure OpenAI, Grok, Grok Bot, AI Studio are excluded from this ranking** — no official uptime metric and no direct latency probe, so AIWatch can measure only two of the Score's four components and withholds a Score rather than rank on insufficient signal. Incidents are still tracked (see [Incident Summary](#incident-summary)). **Tavily, Firecrawl, Lovable, v0, Kilo AI Gateway, Lyceum are excluded from this ranking** — they were added to AIWatch mid-month, so the partial-month Score rests on insufficient coverage; they rejoin once a full month of data accrues.*

| Rank | Service | Score | Grade | Uptime Source | Why |
|---|---|---|---|---|---|
| 1= | Kimi App | 100 | Excellent | Official | Zero incidents, 100.00% uptime |
| 1= | Windsurf (Devin Desktop) | 100 | Excellent | Official | Zero incidents, 100.00% uptime |
| 3 | Junie | 95 | Excellent | Official | 2 incidents, avg 39m |
| 4 | Modal | 93 | Excellent | Platform | 6 incidents, fast recovery (avg 14m over 5) |
| 5 | GroqCloud | 92 | Excellent | Official | Zero incidents, 100.00% uptime — lost 8 points on Responsiveness (latency) |
| 6= | Cohere | 91 | Excellent | Official | Zero incidents, 100.00% uptime — lost 9 points on Responsiveness (latency) |
| 6= | GitHub Copilot | 91 | Excellent | Official | 4 incidents, avg 37m |
| 8= | Perplexity | 90 | Excellent | Official | 2 incidents, avg 249h 50m over 1 |
| 8= | Hugging Face | 90 | Excellent | Platform | Zero incidents, 100.00% uptime — lost 11 points on Responsiveness (latency) |
| 8= | DeepSeek App | 90 | Excellent | Official | 7 incidents, fast recovery (avg 22m over 6) |
| 11= | Cerebras Inference | 89 | Good | Official | 1 incident, 5m |
| 11= | LangChain (LangSmith) | 89 | Good | Official | 1 incident, 2h 22m |
| 13= | Kimi API | 88 | Good | Official | Zero incidents, 100.00% uptime — lost 12 points on Responsiveness (latency) |
| 13= | Fish Audio | 88 | Good | Platform | 1 incident |
| 13= | Kimi Code | 88 | Good | Official | Zero incidents, 100.00% uptime — lost 12 points on Responsiveness (latency) |
| 16= | fal.ai | 87 | Good | Official | Zero incidents, 100.00% uptime — lost 13 points on Responsiveness (latency) |
| 16= | Stability AI | 87 | Good | Official | Zero incidents, 100.00% uptime — lost 13 points on Responsiveness (latency) |
| 16= | Black Forest Labs (FLUX) | 87 | Good | Official | Zero incidents, 100.00% uptime — lost 13 points on Responsiveness (latency) |
| 19= | Together AI | 85 | Good | Platform | 10 incidents |
| 19= | Helicone | 85 | Good | Platform | Zero incidents, 99.99% uptime — lost <1 point on Uptime, 15 points on Responsiveness (latency) |
| 21 | Runway | 84 | Good | Official | 2 incidents, fast recovery (avg 28m) |
| 22 | DeepSeek API | 83 | Good | Official | 8 incidents, fast recovery (avg 19m over 7) |
| 23= | Claude API | 81 | Good | Official | 3 incidents, avg 37m |
| 23= | Speechmatics | 81 | Good | Official | 1 incident, 1h 14m |
| 23= | Pinecone | 81 | Good | Official | 2 incidents, avg 2h 51m |
| 23= | Langfuse | 81 | Good | Official | 1 incident, 10m |
| 23= | claude.ai | 81 | Good | Official | 8 incidents, avg 7h 21m |
| 28= | turbopuffer | 79 | Good | Official | 1 incident, 1h 3m |
| 28= | Claude Code | 79 | Good | Official | 4 incidents, avg 56m |
| 30 | Jina AI | 78 | Good | Official | 54 incidents, fast recovery (avg 16m over 40) |
| 31 | AssemblyAI | 77 | Good | Official | 1 incident, 3h 44m |
| 32 | Codex | 76 | Good | Official | 7 incidents, avg 13h 40m |
| 33= | OpenRouter | 75 | Good | Official | 3 incidents, avg 9h 12m |
| 33= | ElevenLabs | 75 | Good | Official | 5 incidents, avg 3h 45m over 4 |
| 35 | Fireworks AI | 74 | Fair | Official | 48 incidents, avg 1h over 42 |
| 36= | OpenAI API | 72 | Fair | Official | 7 incidents, avg 4h 21m |
| 36= | Twelve Labs | 72 | Fair | Official | 13 incidents, avg 38m |
| 38 | ChatGPT | 67 | Fair | Official | 18 incidents, avg 5h 7m over 16 |
| 39 | Mistral API | 59 | Fair | Official | 5 incidents, avg 12h 49m over 4 |
| 40 | Deepgram | 50 | Degrading | Official | 5 incidents, avg 6h 49m over 4 |
| 41 | Luma (Dream Machine) | 21 | Unstable | Platform | 1 incident, 78h |

**No Official Uptime**

*Scored on Incidents + Recovery + Responsiveness only — no official uptime metric, so these Scores are not on the same scale as a Score built from a measured uptime. Ranked separately rather than merged into one shared rank.*

| Rank | Service | Score | Grade | Why |
|---|---|---|---|---|
| 1 | Gemini API | 85 | Good | Zero incidents — lost 15 points on Responsiveness (latency) |
| 2 | Replicate | 82 | Good | Zero incidents — lost 19 points on Responsiveness (latency) |
| 3 | Amazon Bedrock | 74 | Fair | Zero incidents — lost 26 points on Responsiveness (latency) |
| 4 | Voyage AI | 71 | Fair | 3 incidents, fast recovery (avg 23m) |
| 5 | SpaceXSI API | 69 | Fair | 4 incidents, avg 1h 9m |
| 6 | Grok Build (Cursor) | 52 | Degrading | 8 incidents, avg 1h 33m |

**Grade scale**: Excellent (90+) · Good (75+) · Fair (55+) · Degrading (40+) · Unstable (<40)

<!-- Generate with: node scripts/generate-charts.js 2026-12/index.md -->
![AIWatch Score Rankings](../assets/2026-12/score-chart.svg)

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
<tr><td>Kimi API</td><td>100.00%</td></tr>
<tr><td>Speechmatics</td><td>100.00%</td></tr>
<tr><td>Hugging Face</td><td>100.00%</td></tr>
<tr><td>fal.ai</td><td>100.00%</td></tr>
<tr><td>Stability AI</td><td>100.00%</td></tr>
<tr><td>Black Forest Labs (FLUX)</td><td>100.00%</td></tr>
<tr><td>LangChain (LangSmith)</td><td>100.00%</td></tr>
<tr><td>Langfuse</td><td>100.00%</td></tr>
<tr><td>Kimi App</td><td>100.00%</td></tr>
<tr><td>Windsurf (Devin Desktop)</td><td>100.00%</td></tr>
<tr><td>Kimi Code</td><td>100.00%</td></tr>
<tr><td>Firecrawl</td><td>100.00%</td></tr>
<tr><td>v0</td><td>100.00%</td></tr>
<tr><td>Kilo AI Gateway</td><td>100.00%</td></tr>
<tr><td>Lyceum</td><td>100.00%</td></tr>
<tr><td>Fish Audio</td><td>99.99%</td></tr>
<tr><td>Pinecone</td><td>99.99%</td></tr>
<tr><td>Modal</td><td>99.99%</td></tr>
<tr><td>Helicone</td><td>99.99%</td></tr>
<tr><td>Tavily</td><td>99.98%</td></tr>
<tr><td>Runway</td><td>99.97%</td></tr>
<tr><td>turbopuffer</td><td>99.96%</td></tr>
<tr><td>GitHub Copilot</td><td>99.96%</td></tr>
<tr><td>Lovable</td><td>99.96%</td></tr>
<tr><td>Twelve Labs</td><td>99.95%</td></tr>
<tr><td>Junie</td><td>99.94%</td></tr>
<tr><td>DeepSeek API</td><td>99.91%</td></tr>
<tr><td>AssemblyAI</td><td>99.91%</td></tr>
<tr><td>DeepSeek App</td><td>99.91%</td></tr>
<tr><td>Together AI</td><td>99.90%</td></tr>
<tr><td>Jina AI</td><td>99.89%</td></tr>
<tr><td>Claude API</td><td>99.85%</td></tr>
<tr><td>claude.ai</td><td>99.85%</td></tr>
<tr><td>Claude Code</td><td>99.85%</td></tr>
<tr><td>ElevenLabs</td><td>99.75%</td></tr>
<tr><td>OpenAI API</td><td>99.64%</td></tr>
<tr><td>Fireworks AI</td><td>99.32%</td></tr>
<tr><td>Codex</td><td>99.12%</td></tr>
<tr><td>OpenRouter</td><td>98.88%</td></tr>
<tr><td>Mistral API</td><td>98.86%</td></tr>
<tr><td>ChatGPT</td><td>98.31%</td></tr>
<tr><td>Deepgram</td><td>97.12%</td></tr>
<tr><td>Luma (Dream Machine)</td><td>91.40%</td></tr>
</tbody>
</table>

*AI Studio, Amazon Bedrock, Azure OpenAI, Gemini API, Grok, Grok Bot, Grok Build (Cursor), Replicate, SpaceXSI API, and Voyage AI do not publish a comparable uptime percentage on their status pages — they're excluded from this table for that reason. (SpaceXSI API's [status page](https://status.x.ai) does expose per-endpoint live success rates measured since its monitoring system's last restart, but those numbers are not directly comparable to the figures above.)*

---

## Component Reliability

> AIWatch surfaces a **per-component uptime breakdown** — each multi-surface service's weakest component over the days AIWatch could read its status page, the surface most likely to be your bottleneck that a single service-level uptime number hides. It is a different measurement from the 30-Day Uptime table and **is not a Score input**; see [About This Report → Component Reliability](#about-this-report).

| Service | Weakest Component | Uptime | Components |
|---|---|---|---|
| Deepgram | Voice Agent API: Downstream Providers | 34.76% | 8 |
| Mistral API | Responses API | 88.45% | 14 |
| claude.ai | claude.ai | 92.50% | 2 |
| ChatGPT | Conversations | 94.43% | 14 |
| OpenAI API | Agents | 96.41% | 14 |
| Codex | Codex on Web | 97.07% | 4 |
| Fireworks AI | GLM-5.4 | 97.22% | 43 |
| Pinecone | Pod Indexes | 97.52% | 5 |
| Grok Build (Cursor) | Origin | 97.72% | 8 |
| Twelve Labs | Video Indexing Task API - Marengo3.0 | 98.52% | 20 |
| ElevenLabs | All features | 99.15% | 8 |
| Jina AI | jina-clip-v2 | 99.37% | 15 |
| AssemblyAI | Streaming API | 99.48% | 6 |
| GitHub Copilot | Copilot | 99.89% | 2 |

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
| OpenRouter | 28 ms | 0.89 |
| Fireworks AI | 68 ms | 0.48 |
| Gemini API | 68 ms | 0.72 |
| Replicate | 84 ms | 1.24 |
| SpaceXSI API | 114 ms | 0.69 |
| Cerebras Inference | 115 ms | 0.74 |
| Claude API | 119 ms | 0.67 |
| Claude Code | 119 ms | 0.67 |
| Hugging Face | 124 ms | 0.75 |
| Perplexity | 131 ms | 0.65 |
| GroqCloud | 132 ms | 0.40 |
| Codex | 136 ms | 0.51 |
| OpenAI API | 136 ms | 0.51 |
| Together AI | 152 ms | 0.37 |
| Cohere | 155 ms | 0.47 |
| fal.ai | 165 ms | 1.63 |
| Mistral API | 168 ms | 0.74 |
| ElevenLabs | 177 ms | 0.64 |
| Fish Audio | 195 ms | 0.64 |
| Stability AI | 205 ms | 1.34 |
| Pinecone | 218 ms | 0.54 |
| Jina AI | 239 ms | 0.61 |
| Kimi API | 240 ms | 0.66 |
| Voyage AI | 276 ms | 1.13 |
| LangChain (LangSmith) | 285 ms | 0.51 |
| Runway | 313 ms | 0.76 |
| DeepSeek API | 317 ms | 0.21 |
| turbopuffer | 330 ms | 1.17 |
| AssemblyAI | 341 ms | 0.84 |
| Black Forest Labs (FLUX) | 361 ms | 0.62 |
| Twelve Labs | 382 ms | 0.78 |
| Speechmatics | 435 ms | 0.92 |
| Grok Build (Cursor) | 475 ms | 0.89 |
| Luma (Dream Machine) | 481 ms | 0.99 |
| Amazon Bedrock | 560 ms | 0.81 |
| Langfuse | 578 ms | 0.91 |
| Helicone | 587 ms | 0.56 |
| Kimi Code | 766 ms | 0.23 |
| Deepgram | 806 ms | 0.58 |

---


## API Response Time — Monthly p75

These p75 figures are a network-latency reference: direct API-endpoint round-trip time, probed from the Cloudflare Workers edge every 5 minutes — not inference latency. A probe that timed out measured no round trip and is left out of these figures; from October 2026, so is a probe answered with a server error (HTTP 5xx). Lower is better. **This table does not feed the Score** — the Score's Responsiveness component reads the *median* (p50) RTT and its stability instead, shown above under [Responsiveness Inputs](#responsiveness-inputs-score-component). So this table ranks *which service is fastest on the network*, while [AIWatch Score](#aiwatch-score--december-2026-reliability-rankings) ranks *which is safest to rely on*. A service AIWatch does not probe has no row here; that alone does not drop it from the Score ranking.

<!-- Data source: curl https://api.ai-watch.dev/api/probe/history?days=30 -->
<!-- One row per service with an archived avgLatencyMs (the probe set is on /methodology). A service AIWatch does not probe simply has no row here; that alone does not affect its Score. -->
<!-- p95 + Spikes are present in probe:daily:{date} (CLAUDE.md KV schema) but not yet
     surfaced by /api/report. vs-Last-Month additionally requires reading the previous
     month's archive:monthly:* and computing deltas. Re-add the columns once the
     report API carries them — file a tracking issue if not already open. -->

| Rank | Service | p75 (ms) |
|---|---|---|
| 1 | OpenRouter | 39 |
| 2 | Fireworks AI | 84 |
| 3 | Gemini API | 88 |
| 4 | Replicate | 114 |
| 5 | Cerebras Inference | 144 |
| 6 | Kilo AI Gateway | 149 |
| 7 | Claude API | 150 |
| 8 | SpaceXSI API | 151 |
| 9 | Perplexity | 156 |
| 10 | Hugging Face | 163 |
| 11 | GroqCloud | 165 |
| 12 | OpenAI API | 181 |
| 13 | Together AI | 189 |
| 14 | Cohere | 195 |
| 15 | Mistral API | 220 |
| 16 | ElevenLabs | 234 |
| 17 | Fish Audio | 250 |
| 18 | Pinecone | 272 |
| 19 | Stability AI | 288 |
| 20 | Jina AI | 300 |
| 21 | Kimi API | 320 |
| 22 | Lyceum | 323 |
| 23 | Tavily | 326 |
| 24 | DeepSeek API | 346 |
| 25 | LangChain (LangSmith) | 355 |
| 26 | fal.ai | 374 |
| 27 | Voyage AI | 389 |
| 28 | Runway | 397 |
| 29 | Lovable | 459 |
| 30 | Black Forest Labs (FLUX) | 512 |
| 31 | AssemblyAI | 547 |
| 32 | Firecrawl | 558 |
| 33 | turbopuffer | 571 |
| 34 | v0 | 578 |
| 35 | Speechmatics | 580 |
| 36 | Luma (Dream Machine) | 610 |
| 37 | Grok Build (Cursor) | 618 |
| 38 | Twelve Labs | 674 |
| 39 | Amazon Bedrock | 682 |
| 40 | Langfuse | 775 |
| 41 | Kimi Code | 855 |
| 42 | Helicone | 869 |
| 43 | Deepgram | 1048 |


---

## Detection & RTT Degradation

### RTT Degradation Detection

AIWatch's direct RTT probes flagged **140** RTT degradation signals this month, of which **77** were **not reflected on the providers' official status pages at the time of detection**.

| Service | RTT Degradations | Not on Status Page |
|---|---|---|
| Luma (Dream Machine) | 62 | 0 |
| Replicate | 34 | 34 |
| Jina AI | 18 | 18 |
| fal.ai | 11 | 11 |
| Mistral API | 6 | 6 |
| OpenRouter | 3 | 3 |
| Fish Audio | 1 | 0 |
| Grok Build (Cursor) | 1 | 1 |
| Gemini API | 1 | 1 |
| Fireworks AI | 1 | 1 |
| Lovable | 1 | 1 |
| Kimi API | 1 | 1 |

**Followed by a new official incident on the same service**, by time since the first spike:

| Within | All Detections | Not on Status Page |
|---|---|---|
| 1 hour | 0 of 140 (0%) | 0 of 77 (0%) |
| 6 hours | 1 of 140 (1%) | 1 of 77 (1%) |
| 24 hours | 19 of 139 (14%) | 19 of 76 (25%) |

Only detections whose whole window falls inside the month are counted here, so the denominators can be smaller than the totals above.

> A detection is a signal, not a confirmed outage — what is counted: [How AIWatch Works → Detection](https://ai-watch.dev/methodology#detection).

---


## AI Prediction Accuracy

When an incident opens, AIWatch's AI publishes an estimated recovery window. **100** of those estimates could be scored against the incident's actual recovery in December. Median absolute error: **34m**.

| Metric | Value |
|---|---|
| Estimates scored | 100 |
| Median absolute error | 34m |
| Recovered within ½× to 1× the estimate | 28 (28%) |
| Recovered in under half the estimate | 31 (31%) |
| Took longer than the estimate | 41 (41%) |

> **How this is scored**: the estimate is the upper bound of the recovery window AIWatch published for that incident, and the error is the gap between that bound and the actual recovery. The three outcome rows add up to the estimates scored. One provider incident affecting several services is scored once. Not every incident carries an estimate, so this is a sample of the month's incidents — it is not comparable to the incident counts elsewhere in this report.

**Against past recovery times.** Would a simpler rule have done as well? For **73** of these incidents the service had enough earlier recorded incidents to estimate from how long they took. The same incidents, scored against each estimate:

| Estimate | Within ½× to 1× | Under ½× | Took longer | Median absolute error |
|---|---|---|---|---|
| AIWatch AI estimate | 16 | 24 | 33 | 42m |
| Past median recovery | 22 | 12 | 39 | 31m |
| Past 80th-percentile recovery | 11 | 40 | 22 | 1h 14m |

Recovered within ½× to 1× the estimate: **16** of 73 for the AI estimate, 22 for the past median, 11 for the past 80th percentile. Took longer than the estimate: 33, 39 and 22.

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
<tr><th>Service</th><th>Inc</th><th>Downtime (longest)</th><th class="hide-mobile">Longest</th><th>Avg Resolution</th></tr>
</thead>
<tbody>
<tr><td>Perplexity</td><td>2</td><td>249h 50m (249h 50m)</td><td class="hide-mobile">249h 50m</td><td>249h 50m over 1</td></tr>
<tr><td>Codex</td><td>7</td><td>95h 39m (70h 28m)</td><td class="hide-mobile">70h 28m</td><td>13h 40m</td></tr>
<tr><td>ChatGPT</td><td>18</td><td>81h 46m (31h 32m)</td><td class="hide-mobile">31h 32m</td><td>5h 7m over 16</td></tr>
<tr><td>Luma (Dream Machine)</td><td>1</td><td>78h (78h)</td><td class="hide-mobile">78h</td><td>78h</td></tr>
<tr><td>claude.ai</td><td>8</td><td>58h 47m (46h 43m)</td><td class="hide-mobile">46h 43m</td><td>7h 21m</td></tr>
<tr><td>Mistral API</td><td>5</td><td>51h 15m (27h 3m)</td><td class="hide-mobile">27h 3m</td><td>12h 49m over 4</td></tr>
<tr><td>Fireworks AI</td><td>48</td><td>42h 3m (15h 42m)</td><td class="hide-mobile">15h 42m</td><td>1h over 42</td></tr>
<tr><td>OpenAI API</td><td>7</td><td>30h 26m (19h 45m)</td><td class="hide-mobile">19h 45m</td><td>4h 21m</td></tr>
<tr><td>OpenRouter</td><td>3</td><td>27h 35m (25h 37m)</td><td class="hide-mobile">25h 37m</td><td>9h 12m</td></tr>
<tr><td>Deepgram</td><td>5</td><td>27h 16m (24h 25m)</td><td class="hide-mobile">24h 25m</td><td>6h 49m over 4</td></tr>
<tr><td>Grok Bot</td><td>8</td><td>15h 47m (5h 13m)</td><td class="hide-mobile">5h 13m</td><td>1h 58m</td></tr>
<tr><td>ElevenLabs</td><td>5</td><td>14h 58m (11h 5m)</td><td class="hide-mobile">11h 5m</td><td>3h 45m over 4</td></tr>
<tr><td>Together AI</td><td>10</td><td>12h 48m</td><td class="hide-mobile">—</td><td>—</td></tr>
<tr><td>Grok Build (Cursor)</td><td>8</td><td>12h 22m (5h 13m)</td><td class="hide-mobile">5h 13m</td><td>1h 33m</td></tr>
<tr><td>Jina AI</td><td>54</td><td>10h 58m (1h)</td><td class="hide-mobile">1h</td><td>16m over 40</td></tr>
<tr><td>Twelve Labs</td><td>13</td><td>8h 10m (2h 8m)</td><td class="hide-mobile">2h 8m</td><td>38m</td></tr>
<tr><td>Pinecone</td><td>2</td><td>5h 42m (5h 35m)</td><td class="hide-mobile">5h 35m</td><td>2h 51m</td></tr>
<tr><td>Grok</td><td>3</td><td>4h 38m (2h 34m)</td><td class="hide-mobile">2h 34m</td><td>1h 33m</td></tr>
<tr><td>SpaceXSI API</td><td>4</td><td>4h 36m (1h 44m)</td><td class="hide-mobile">1h 44m</td><td>1h 9m</td></tr>
<tr><td>Claude Code</td><td>4</td><td>3h 45m (1h 53m)</td><td class="hide-mobile">1h 53m</td><td>56m</td></tr>
<tr><td>AssemblyAI</td><td>1</td><td>3h 44m (3h 44m)</td><td class="hide-mobile">3h 44m</td><td>3h 44m</td></tr>
<tr><td>Lovable</td><td>4</td><td>2h 40m (1h 6m)</td><td class="hide-mobile">1h 6m</td><td>40m</td></tr>
<tr><td>GitHub Copilot</td><td>4</td><td>2h 26m (59m)</td><td class="hide-mobile">59m</td><td>37m</td></tr>
<tr><td>LangChain (LangSmith)</td><td>1</td><td>2h 22m (2h 22m)</td><td class="hide-mobile">2h 22m</td><td>2h 22m</td></tr>
<tr><td>DeepSeek API</td><td>8</td><td>2h 16m (41m)</td><td class="hide-mobile">41m</td><td>19m over 7</td></tr>
<tr><td>DeepSeek App</td><td>7</td><td>2h 14m (41m)</td><td class="hide-mobile">41m</td><td>22m over 6</td></tr>
<tr><td>Claude API</td><td>3</td><td>1h 52m (52m)</td><td class="hide-mobile">52m</td><td>37m</td></tr>
<tr><td>Junie</td><td>2</td><td>1h 17m (45m)</td><td class="hide-mobile">45m</td><td>39m</td></tr>
<tr><td>Speechmatics</td><td>1</td><td>1h 14m (1h 14m)</td><td class="hide-mobile">1h 14m</td><td>1h 14m</td></tr>
<tr><td>Modal</td><td>6</td><td>1h 11m (22m)</td><td class="hide-mobile">22m</td><td>14m over 5</td></tr>
<tr><td>Voyage AI</td><td>3</td><td>1h 9m (41m)</td><td class="hide-mobile">41m</td><td>23m</td></tr>
<tr><td>turbopuffer</td><td>1</td><td>1h 3m (1h 3m)</td><td class="hide-mobile">1h 3m</td><td>1h 3m</td></tr>
<tr><td>Runway</td><td>2</td><td>55m (35m)</td><td class="hide-mobile">35m</td><td>28m</td></tr>
<tr><td>Fish Audio</td><td>1</td><td>30m</td><td class="hide-mobile">—</td><td>—</td></tr>
<tr><td>Langfuse</td><td>1</td><td>10m (10m)</td><td class="hide-mobile">10m</td><td>10m</td></tr>
<tr><td>Cerebras Inference</td><td>1</td><td>5m (5m)</td><td class="hide-mobile">5m</td><td>5m</td></tr>
<tr><td>Tavily</td><td>1</td><td>5m (5m)</td><td class="hide-mobile">5m</td><td>5m</td></tr>
</tbody>
</table>

**Zero incidents (20 services):** Gemini API, Amazon Bedrock, Azure OpenAI, Cohere, GroqCloud, Kimi API, Hugging Face, Replicate, fal.ai, Stability AI, Black Forest Labs (FLUX), Helicone, Kimi App, Windsurf (Devin Desktop), Kimi Code, Firecrawl, v0, AI Studio, Kilo AI Gateway, Lyceum — confirmed via their status-page incident feeds.

---

## Notable Incidents

<!-- BEGIN AUTO-DRAFT (Notable Incidents) — review, adapt into the entries below, then DELETE this entire block before merge -->
_Auto-generated retrospective draft (gemma) — review for accuracy, adapt, then delete this block._

### 1. Voice Agent third-party provider instability (Google)
**Affected**: Deepgram
**Duration**: ongoing

Third-party provider instability impacted Voice Agent capabilities and remains under investigation.

### 2. Luma Agents are undergoing maintenance — down
**Affected**: Luma (Dream Machine)
**Duration**: 3d 6h

Luma Agents experienced a complete outage due to scheduled or emergency maintenance.

### 3. Some users unable to sign in with Apple on the Claude iOS app
**Affected**: claude.ai
**Duration**: 1d 23h

Authentication failures occurred for users attempting to sign in via Apple on the iOS mobile application.

### 4. Delays opening and sharing files in ChatGPT
**Affected**: ChatGPT
**Duration**: 1d 6h

Users experienced latency and performance issues when attempting to open or share files within the interface.

### 5. Degraded agent performance requests on Default and Grok models
**Affected**: Grok Build (Cursor)
**Duration**: 5h 13m

Critical degradation in agent performance affected requests made to both Default and Grok models.

### 6. Degraded performance in Deepgram API (AU, EU, IN & Global)
**Affected**: Deepgram (AU, EU, IN & Global)
**Duration**: 1 day

API performance degradation impacted multiple geographic regions including Australia, Europe, and India.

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

- Treat Grok Bot and Grok Build (Cursor) as high-risk services due to degrading reliability scores and critical performance incidents.
- Avoid relying on Deepgram for production voice workflows given the current score degradation and ongoing third-party instability.
- Implement robust error handling and longer timeout buffers for Mistral API and Codex due to extended recovery durations.
- Utilize Modal and GitHub Copilot for mission-critical tasks where high reliability and rapid recovery are required.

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

**Total alerts:** 3

**By source**

| Source | Count |
|---|---|
| NVD | 2 |
| OSV.dev | 1 |
{: .numeric-table .label-first}

**By severity**

| Critical | High | Medium | Low |
| --- | --- | --- | --- |
| 1 | 1 | 1 | 0 |
{: .numeric-table}

**Most affected services**

- **Product**: a CVE in the service's own product (NVD)
- **SDK**: a CVE in an SDK/package you install (OSV)

| Service | Product | SDK | Total |
|---|---|---|---|
| Gemini | 1 | 0 | 1 |
| Grok | 1 | 0 | 1 |
| Hugging Face | 0 | 1 | 1 |
{: .numeric-table .label-first}

### Top Findings



#### 1. [CVE-2026-85259: A Code Injection vulnerability in automated triage workflows in Google Gemini CLI and run-gemini-cli GitHub Action versions prior to 2026...](https://nvd.nist.gov/vuln/detail/CVE-2026-85259) · `critical`
- **Source:** NVD
- **Affected:** Gemini
- **Detected:** 2026-12-01

#### 2. [Transformers: serve model-pin bypass allows arbitrary model loading and conditional code execution](https://nvd.nist.gov/vuln/detail/CVE-2026-145808) · `high`
- **Source:** OSV.dev
- **Affected:** Hugging Face
- **Detected:** 2026-12-22

#### 3. [CVE-2026-149028: xAI Grok web chat through 2026-08-19 contains an indirect prompt injection vulnerability that allows attackers to bypass guardrails by su...](https://nvd.nist.gov/vuln/detail/CVE-2026-149028) · `medium`
- **Source:** NVD
- **Affected:** Grok
- **Detected:** 2026-12-09

---


## About This Report

* **Data Sources:** Real-time data is aggregated from official status pages via multiple frameworks, including Atlassian Statuspage, incident.io, Google Cloud Status, Better Stack, Instatus, OnlineOrNot, and RSS feeds (Source: [ai-watch.dev](https://ai-watch.dev)).
* **Monitoring Frequency:** All 57 services are polled every **5 minutes** via Cloudflare Workers. Those with a probeable API endpoint also get a direct response-time (RTT) health-check at the same interval.
* **AIWatch Score (0–100):** Calculated from four components — **Uptime** (40%), **Incident affected days** (25%), **Recovery speed** (15%), and **Responsiveness** (20%). A service with no probe endpoint is scored on the remaining components rescaled to 100, with **no penalty**. A service that has a probe but fewer than 7 days of samples gets that same rescale **plus a 5% penalty** until its probe data matures. Full methodology: [ai-watch.dev/methodology#score](https://ai-watch.dev/methodology#score)
* **Uptime Source:** *Official* = AIWatch computes an uptime figure from the incident and outage records the provider publishes on its status page. *Platform* = a different computation built from the status-page platform's own monitors (Better Stack) rather than incidents the provider declared. *No uptime* = no uptime figure resolved for this row — usually because the status page publishes none, occasionally a figure AIWatch computed but withheld; a service in this tier may still publish incident records, which is what drives the MTTR/downtime figures elsewhere in this report. The exact window and weighting behind each figure varies by status-page platform; full source-by-source method: [ai-watch.dev/methodology](https://ai-watch.dev/methodology#uptime). The Score then drops its 40-point Uptime component and is rescaled over the remaining signals (incidents, recovery, responsiveness), so the result is **not** on the same scale as a Score built from a measured uptime. Where this report knows which services those are, they are **ranked in their own table**, never merged into a single rank sequence. A service with **neither** uptime **nor** a probe has too little signal, so its Score is withheld and it is not ranked at all. The note above the Score table names whichever services that is — the membership is read from the data, not fixed here. A service AIWatch tracked for only part of the month is **excluded from the ranking** rather than labelled — its partial-month Score would rest on insufficient coverage. The label describes the Uptime input, not the Score's rigour.
* **Uptime Metrics:** Every percentage in the 30-Day Uptime table is computed by AIWatch from the outage records the status page publishes — never copied from the figure a provider displays on its own page, and computed by a different method depending on the Uptime Source (see *Uptime Source* above). Its **scope** depends on what the page exposes: a single component for some services, a worst-of across a component set for others, an upstream platform monitor for others still. A service with no resolved uptime figure (see *No uptime* under *Uptime Source* above) doesn't get a row in this table at all. A service's **Incident Summary** count and total downtime are not limited to that same scope, though — an incident on a component outside it still adds to those totals without moving the uptime percentage, which is why the two can diverge sharply for one long incident on a narrower surface. An incident can also add to those totals without moving the uptime percentage when the status page never marks any component degraded or down while it is open.
* **Component Reliability:** A **different measurement** from every other uptime figure in this report — do not compare them. AIWatch polls each service's status page every 5 minutes and, per component, counts a poll as good **only** when that component reads `operational`; `degraded` and `partial outage` both count against it, with no weighting by incident severity (severity is recorded per *service*, not per component). The percentage is that ratio of good polls, over the days AIWatch could read the page. Only components AIWatch surfaces for that service are counted — billing, docs and compliance surfaces are excluded — and a service needs at least two of them to appear at all. The table lists only each service's **weakest** component, and only when it fell below 99.9%: it is a list of where to look, not a ranking of everything.
* **Timezone Standard:** All timestamps are recorded in **UTC**.

**Next report**: January 2027

---

- **Live status** — [ai-watch.dev](https://ai-watch.dev)
- **Slack/Discord alerts** — [ai-watch.dev/#settings](https://ai-watch.dev/#settings)
- **Score methodology** — [ai-watch.dev/methodology#score](https://ai-watch.dev/methodology#score)
- **All reports** — [ai-watch.dev/reports](https://ai-watch.dev/reports/)

---

- *Have feedback or spotted an error?* [Open an issue](https://github.com/bentleypark/aiwatch/issues/new)
- *Want us to track a service?* [Request here](https://github.com/bentleypark/aiwatch/issues/new?template=service_request.md)
