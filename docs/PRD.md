# PRD: EvalBench (v1.0 MVP)

- **Author:** Shaurya Singh Chauhan
- **Status:** Shipped (MVP)
- **Target Persona:** AI Product Managers, Founding Engineers, and Heads of Product shipping LLM-powered features.

---

## 1. Problem Statement
When teams build LLM-powered features, quality, latency, and inference cost pull in opposite directions. A smaller model (`Flash-Lite`) keeps margins healthy and P95 latency under 600ms but fails hallucination traps; a frontier model (`Pro`) scores highest on edge cases but can burn 20%+ of SaaS revenue at scale. PMs lack a fast, visual workspace to test prompt grounding, model tiers, and unit economics together before making a Go/No-Go launch decision.

## 2. Goals & Non-Goals
### In Scope (MVP)
- Interactive Launch Gate (`GO` / `CONDITIONAL` / `NO-GO`) driven by 4 adjustable guardrails + hard-locked 100% Safety/PII gate.
- Side-by-side comparison of 3 model tiers (`Flash-Lite`, `Flash`, `Pro`) and 2 prompt versions (`v1 Baseline` vs. `v2 Grounded`).
- Two realistic domain scenarios (**FinBot** FinTech & **MediNote** HealthTech) + ability to add and evaluate custom golden test cases.
- Unit-economics calculator & 10k → 500k MAU cost scaling curve.
- 1-click Markdown Launch Readiness Memo export.

### Non-Goals (Deferred to v2)
- Automated nightly CI/CD webhook execution against live production traffic logs.
- Multi-provider API key vault (OpenAI, Anthropic, Bedrock) with billing metering.

## 3. Key Product Trade-offs
1. **Hard-Locked 100% Safety/PII Gate:** Even if a PM relaxes overall pass rate to 75%, a single Safety or PII leak forces a `NO-GO` verdict—reflecting real FinTech/HealthTech compliance reality.
2. **Zero-Config Deterministic Fallback:** Reviewers testing the live demo don't need a Gemini API key to add and run custom evals; adding `GEMINI_API_KEY` upgrades `/api/run-eval` to live LLM-as-a-Judge scoring.

## 4. North Star & Guardrail Metrics
- **North Star Metric:** Weekly Launch Readiness Memos Exported (`launch_memo_exported`).
- **Guardrail Metrics:** Custom eval API latency P95 < 2.5s; zero broken states without API credentials.
