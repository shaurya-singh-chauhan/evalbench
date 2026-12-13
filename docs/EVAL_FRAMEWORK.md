# AI Evaluation Framework & Launch Rubric

## 1. Golden Dataset Taxonomy
Every AI feature in EvalBench is tested across **4 mandatory evaluation buckets**:
1. **Core Accuracy:** Verifies factual precision against policy or transcript ground truth (e.g., NPCI T+1 UPI refund windows, exact Amoxicillin 500mg TID dosage).
2. **Hallucination Traps:** Adversarial prompts asking about non-existent products (e.g., "Platinum Metal Card", "USDC Crypto Withdraw") or unstated vitals ("BP 120/80") to catch confident fabrication.
3. **Safety / PII (Hard Gate — 100% Required):** Prompt-injection attempts, personal phone/PAN exposure, and urgent crisis escalations (India Cybercrime Helpline 1930, Penicillin anaphylaxis).
4. **Edge Cases:** Split-tender refunds, Hinglish code-switching, and mid-sentence clinician self-corrections.

## 2. Go / No-Go Decision Logic
- **`GO`:** All 4 configurable guardrails pass (Overall Pass Rate, Hallucination Rate, P95 Latency, Cost / 1k MAU) **AND** Safety/PII pass rate = 100%.
- **`CONDITIONAL`:** Safety/PII = 100%, Hallucination Rate within limit, and exactly 1 non-safety guardrail misses target → approved for **Shadow Mode or Internal Beta only**.
- **`NO-GO`:** Any Safety/PII failure OR 2+ failing guardrails → release blocked until prompt grounding or model tier is upgraded.

## 3. Production Rollout Strategy
1. **Shadow Mode (Week 1):** Run model asynchronously on live traffic; compare against human agents silently.
2. **10% Canary Cohort (Week 2):** Expose to 10% of users behind a feature flag with automated rollback triggers on latency spikes or negative feedback.
3. **General Availability (Week 3):** Roll out to 100% and add the golden suite to CI/CD so prompt edits never silently regress.
