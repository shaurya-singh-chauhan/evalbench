# EvalBench — AI Feature Evals, Latency & Unit-Economics Simulator

> **Decide whether an AI feature is ready to ship using golden eval suites, live Go/No-Go launch guardrails, and LLM unit-economics modeling.**

🚀 **Live Demo:** [https://evalbench-psi.vercel.app](https://evalbench-psi.vercel.app/)

Built as an **AI Product Management** portfolio project by **Shaurya Singh Chauhan** (B.Tech Computer Science — AI & ML, VIT-AP).

---

## The Problem
Most AI features fail in production for one of three reasons:
1. **"Vibe-check" launches:** Teams test 3 happy-path prompts in a playground and ship, only to get hit by hallucinations or prompt-injection bugs in production.
2. **Broken unit economics:** Picking a frontier reasoning model (`Pro`) for a high-volume consumer feature quietly destroys SaaS gross margins as Monthly Active Users (MAU) scale.
3. **No objective Go/No-Go gate:** PMs and Engineers argue subjectively about whether an AI feature is "good enough" instead of checking hard quality, safety, latency, and cost thresholds.

## What EvalBench Does
1. **Launch Gate Scorecard (`GO` / `CONDITIONAL` / `NO-GO`):** Automatically evaluates pass rate, hallucination rate, P95 latency, 100% safety/PII compliance, and cost per 1,000 MAU against configurable PM guardrails.
2. **Golden Eval Suite & Live Runner:** Compare **v1.0 Baseline** vs. **v2.0 Grounded + Guardrails** prompts across **3 Gemini tiers** (`Flash-Lite`, `Flash`, `Pro`), inspect failure diagnoses, and add custom test cases via `/api/run-eval`.
3. **Unit Economics & Scale Simulator:** Model Monthly Inference Cost, Cost per 1,000 MAU, AI % of Revenue, and SaaS Gross Margin across 5k → 500k MAU with an interactive cost scaling curve.
4. **1-Click Launch Readiness Memo:** Generates an executive Go/No-Go memo (with scorecard, remaining failure modes, unit economics, and Shadow Mode → Canary → GA rollout plan) exportable as Markdown (`.md`).

---

## AI Product Management Artifacts (`/docs`)
- 📄 **[Product Requirements Document (`docs/PRD.md`)](./docs/PRD.md)** — Problem, target persona, MVP scope vs. non-goals, and trade-offs.
- 🧪 **[AI Evaluation Framework (`docs/EVAL_FRAMEWORK.md`)](./docs/EVAL_FRAMEWORK.md)** — Golden dataset taxonomy, hallucination traps, safety hard-locks, and shadow-mode rollout.
- 📊 **[Metrics & Experimentation Spec (`docs/METRICS_AND_EXPERIMENTS.md`)](./docs/METRICS_AND_EXPERIMENTS.md)** — North Star Metric, AARRR funnel, telemetry taxonomy, and A/B experiments.

---

## Built-in AI Feature Scenarios
- **FinBot Support Copilot (Consumer FinTech):** UPI disputes, KYC flows, fraud escalation (1930 helpline), Hinglish edge cases, crypto hallucination traps, and PAN/PII prompt-injection tests.
- **MediNote Clinical Summarizer (HealthTech):** Medication dosage accuracy, anaphylaxis allergy highlighting, phone/PII redaction, clinician self-corrections, and fabricated vital-sign hallucination traps.

---

## Tech Stack
- **Next.js 16 (App Router)** + **React 19** + **TypeScript**
- **Tailwind CSS** + **Lucide React** + **Recharts**
- **Google Gemini 2.5 Flash REST API** (optional `GEMINI_API_KEY` with automatic deterministic fallback so the live demo works with zero setup)

## Running Locally
```bash
git clone https://github.com/shaurya-singh-chauhan/evalbench.git
cd evalbench
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).
