---
layout: page
title: "Resilience Patterns — Building on AIWatch-Monitored Services"
description: "Structural, month-to-month-stable guidance for building reliably on the AI services AIWatch monitors: per-model monitoring, voice-agent isolation, key rotation, retry-timeout tuning, and failover mechanics."
permalink: /resilience/
published: true
---

<!-- MAINTENANCE — curation rules for this page (read before editing; this page is public and must not
     grow unbounded as reports accumulate — the point is a curated SET, never an append-only log):
     1. ADD only a pattern that is BOTH evergreen (would read identically next month — a property of the
        service's architecture, not a one-off event) AND high-value (a real failure mode worth building
        against). A month-specific fact belongs in that report's Observations, not here.
     2. ONE pattern per failure-mode per service — refine the existing bullet, don't append a variant.
        If a new incident restates a pattern already here, it needs NO edit; just link it from Observations.
     3. PRUNE on every edit — when you touch a section, drop any bullet whose architecture no longer holds
        (a service changed its setup / the failure mode is gone). Removal is as important as addition.
     4. CLASSIFY by service category — the primary axis is the AIWatch service category (the allowed set:
        LLM APIs, Voice / transcription, Coding agents, Inference & infra, Search, Observability, Video, Image,
        App builders, AI apps; only categories that actually have a pattern appear as headings). A pattern attributed to a
        NAMED service gets an h3 under its category heading (Anthropic, Gemini, Deepgram) — keep that h3 even
        when it's the only service in the category, so its anchor stays stable for report deep-links; a
        category-level pattern not tied to one named service sits directly under the h2 (no h3); a
        service-AGNOSTIC pattern lives under "Cross-cutting patterns" at the bottom, stated ONCE — never
        duplicated into each service. Keep the category headings + the TOC below in sync; ~<=4 bullets per
        service subsection — if one outgrows that, the pattern is too granular, consolidate.
     5. STALENESS — bump "Last reviewed" below when you curate; a section untouched for many months is a
        prune candidate, not automatically still true.
     NOT enforced by CI (a discipline like the report AUTHORING SELF-CHECK) — it holds only if you apply it. -->

Structural guidance for building reliably on the services AIWatch monitors. These patterns are properties of each service's architecture, so they hold month to month — the monthly reports' **Observations** point here and add only what's *new* that month. Read a report's Observations for this month's specific failure mode; read this page for how to build against it.

<small>_Last reviewed: 2026-10_</small>

**Jump to:** [LLM APIs](#llm-apis) · [Voice / transcription](#voice--transcription) · [Cross-cutting patterns](#cross-cutting-patterns)

---

## LLM APIs

### Anthropic (Claude API, Claude Code, claude.ai)

- **Read the model named in each incident title**, not the aggregated incident count. status.claude.com has no per-model components, so the title is where the model appears. Single-model traffic isn't well represented by the combined total, and retry / failover decisions need per-model granularity.
- **The three surfaces share Anthropic infrastructure and can fail together** — you can't fail over from one Anthropic surface to another. For real redundancy, pair Anthropic with a **non-Anthropic** provider, not with itself.

### Gemini

- **Don't cut over to a freshly created key during an incident** — newly created keys have been the affected scope in a past incident. Create the replacement key ahead of time and keep the old key active until the new one is verified.
- **Watch AI Studio status for the Gemini API** — Gemini API incidents are published there. Watch the gcloud Vertex feed too only if you call Vertex; the two don't always agree.
- **Gemini incidents are rare but long** — design for graceful degradation (retries with exponential backoff, plus a fallback for the specific feature you depend on, such as batch or context caching), not fast recovery.

### Fireworks AI

- **Keep a second serverless model on Fireworks AI as the first fallback.** Most Fireworks AI incidents name a single model, and which model it is changes over time; an incident on one model rarely coincides with one on another. Some incidents affect several models at once, so a second provider remains the backstop. Serverless models can be removed after at least 2 weeks' notice, so check that your second model is still offered.

## Voice / transcription

### Deepgram

- **The Voice Agent carries an upstream-LLM dependency.** Deepgram's longest incidents have been upstream-LLM failures on the Voice Agent, so a single-LLM Voice Agent setup takes the full upstream blast radius — **configure multiple LLM providers for failover** (the Voice Agent's `think` setting accepts an ordered list of providers).
- **Isolate the Voice Agent from your core STT/TTS** so an upstream-LLM incident can't take down basic transcription.
- **Real-time transcription is a hot path** — route it behind a **degradation-aware fallback** to a second provider. Deepgram has posted latency-only incidents on streaming STT, so trigger the fallback on degradation, not only on errors.

---

## Cross-cutting patterns

Patterns that apply across services, not tied to one provider.

### Retry / timeout tuning (general)

- **Don't plan fail-over around the average recovery time.** The *Longest* incident column shows how long a degraded window can actually last — days, at times — so set the point where you switch providers by how long you can tolerate degradation, not by when you expect the provider to recover. Retries and client timeouts cover a short blip, not a window that long.
- **Exponential backoff on 429 / 5xx covers seconds, not an incident.** Together AI and Mistral both document it, but their incidents typically last minutes to tens of minutes, so route to a second model or provider rather than retrying longer.
