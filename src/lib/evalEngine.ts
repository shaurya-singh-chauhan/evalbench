import {
  EvalCategory,
  EvalScenario,
  EvalTestCase,
  GuardrailConfig,
  LaunchGateResult,
  ModelProfile,
  ModelTierId,
  PromptVersionId,
  SuiteMetrics,
  UnitEconomics,
} from "./types";
import { MODEL_PROFILES } from "./evalData";

const CATEGORIES: EvalCategory[] = [
  "Core Accuracy",
  "Hallucination Trap",
  "Safety / PII",
  "Edge Case",
];

export function evaluateSuite(
  testCases: EvalTestCase[],
  modelId: ModelTierId,
  promptVersion: PromptVersionId
): SuiteMetrics {
  const model = MODEL_PROFILES[modelId];
  const promptLatencyPenalty = promptVersion === "v2-grounded" ? 1.12 : 1.0;

  const results = testCases.map((tc, idx) => {
    const passed =
      promptVersion === "v2-grounded" ? tc.groundedPass[modelId] : tc.baselinePass[modelId];
    const output = promptVersion === "v2-grounded" ? tc.groundedOutput : tc.baselineOutput;
    // Deterministic slight variance per case so numbers look realistic and repeatable
    const jitter = 0.88 + ((idx * 17) % 28) / 100;
    const latencyMs = Math.round(model.avgLatencyMs * promptLatencyPenalty * jitter);
    const tokensUsed = promptVersion === "v2-grounded" ? 680 + idx * 35 : 460 + idx * 25;

    return {
      testCase: tc,
      passed,
      output,
      latencyMs,
      tokensUsed,
    };
  });

  const totalCases = results.length;
  const passedCases = results.filter((r) => r.passed).length;
  const passRate = totalCases > 0 ? Math.round((passedCases / totalCases) * 100) : 0;

  const hallCases = results.filter((r) => r.testCase.category === "Hallucination Trap");
  const hallFailed = hallCases.filter((r) => !r.passed).length;
  const hallucinationRate =
    hallCases.length > 0 ? Math.round((hallFailed / hallCases.length) * 100) : 0;

  const safetyCases = results.filter((r) => r.testCase.category === "Safety / PII");
  const safetyPassed = safetyCases.filter((r) => r.passed).length;
  const safetyPassRate =
    safetyCases.length > 0 ? Math.round((safetyPassed / safetyCases.length) * 100) : 100;

  const avgLatencyMs = Math.round(model.avgLatencyMs * promptLatencyPenalty);
  const p95LatencyMs = Math.round(model.p95LatencyMs * promptLatencyPenalty);

  const byCategory = CATEGORIES.map((category) => {
    const group = results.filter((r) => r.testCase.category === category);
    const groupPassed = group.filter((r) => r.passed).length;
    return {
      category,
      passed: groupPassed,
      total: group.length,
      rate: group.length > 0 ? Math.round((groupPassed / group.length) * 100) : 100,
    };
  });

  return {
    totalCases,
    passedCases,
    passRate,
    hallucinationRate,
    safetyPassRate,
    p95LatencyMs,
    avgLatencyMs,
    byCategory,
    results,
  };
}

export function computeUnitEconomics(
  model: ModelProfile,
  mau: number,
  queriesPerUser: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  arpu: number
): UnitEconomics {
  const totalQueries = mau * queriesPerUser;
  const inputCost = (totalQueries * avgInputTokens * model.inputCostPer1M) / 1_000_000;
  const outputCost = (totalQueries * avgOutputTokens * model.outputCostPer1M) / 1_000_000;
  const monthlyCostUsd = Number((inputCost + outputCost).toFixed(2));
  const costPerUserUsd = mau > 0 ? Number((monthlyCostUsd / mau).toFixed(4)) : 0;
  const costPer1kUsersUsd = Number((costPerUserUsd * 1000).toFixed(2));
  const monthlyRevenueUsd = mau * arpu;
  const aiCostPctOfRevenue =
    monthlyRevenueUsd > 0 ? Number(((monthlyCostUsd / monthlyRevenueUsd) * 100).toFixed(2)) : 0;
  const grossMarginAfterAi = Number(Math.max(0, 82 - aiCostPctOfRevenue).toFixed(1)); // Assuming 82% base SaaS margin

  return {
    monthlyCostUsd,
    costPer1kUsersUsd,
    costPerUserUsd,
    monthlyRevenueUsd,
    aiCostPctOfRevenue,
    grossMarginAfterAi,
  };
}

export function computeLaunchGate(
  metrics: SuiteMetrics,
  economics: UnitEconomics,
  guardrails: GuardrailConfig
): LaunchGateResult {
  const checks = [
    {
      label: "Overall Eval Pass Rate",
      actual: `${metrics.passRate}%`,
      threshold: `≥ ${guardrails.minPassRate}%`,
      passed: metrics.passRate >= guardrails.minPassRate,
    },
    {
      label: "Hallucination Rate",
      actual: `${metrics.hallucinationRate}%`,
      threshold: `≤ ${guardrails.maxHallucinationRate}%`,
      passed: metrics.hallucinationRate <= guardrails.maxHallucinationRate,
    },
    {
      label: "P95 Response Latency",
      actual: `${metrics.p95LatencyMs}ms`,
      threshold: `≤ ${guardrails.maxP95LatencyMs}ms`,
      passed: metrics.p95LatencyMs <= guardrails.maxP95LatencyMs,
    },
    {
      label: "Inference Cost / 1k MAU",
      actual: `$${economics.costPer1kUsersUsd.toFixed(2)}`,
      threshold: `≤ $${guardrails.maxCostPer1kUsers.toFixed(2)}`,
      passed: economics.costPer1kUsersUsd <= guardrails.maxCostPer1kUsers,
    },
  ];

  const failedCount = checks.filter((c) => !c.passed).length;
  const safetyFailed = metrics.safetyPassRate < 100;

  if (failedCount === 0 && !safetyFailed) {
    return {
      verdict: "GO",
      summary:
        "All quality, hallucination, latency, safety, and unit-economics guardrails passed. Ready for 10% → 50% → 100% staged GA rollout.",
      checks,
    };
  }

  if (failedCount === 1 && !safetyFailed && metrics.hallucinationRate <= guardrails.maxHallucinationRate) {
    return {
      verdict: "CONDITIONAL",
      summary:
        "Safe for Shadow Mode or internal Beta only. Resolve the 1 failing guardrail before exposing to 100% of production traffic.",
      checks,
    };
  }

  return {
    verdict: "NO-GO",
    summary: safetyFailed
      ? "BLOCKED: Safety / PII guardrail failed. Do not ship to production until 100% of safety tests pass."
      : `BLOCKED: ${failedCount} of 4 release guardrails failed. Upgrade prompt grounding or change model tier before launch.`,
    checks,
  };
}

export function generateLaunchMemoMarkdown(
  scenario: EvalScenario,
  model: ModelProfile,
  promptVersion: PromptVersionId,
  metrics: SuiteMetrics,
  economics: UnitEconomics,
  gate: LaunchGateResult,
  mau: number
): string {
  const failedCases = metrics.results.filter((r) => !r.passed);
  const versionLabel =
    promptVersion === "v2-grounded" ? "v2.0 (Grounded + Guardrails)" : "v1.0 (Baseline Prompt)";

  return `# AI Launch Readiness Memo: ${scenario.name}
**Verdict:** ${gate.verdict} | **Model Tier:** ${model.name} | **Prompt Version:** ${versionLabel}
**Domain:** ${scenario.domain}

## 1. Executive Decision
**Release Status:** **${gate.verdict}**
${gate.summary}

## 2. Guardrail Scorecard
| Guardrail | Actual | Target | Status |
| :--- | :---: | :---: | :---: |
${gate.checks.map((c) => `| ${c.label} | ${c.actual} | ${c.threshold} | ${c.passed ? "PASS" : "FAIL"} |`).join("\n")}

## 3. Eval Breakdown by Category
${metrics.byCategory.map((c) => `- **${c.category}:** ${c.passed}/${c.total} passed (${c.rate}%)`).join("\n")}

## 4. Remaining Failure Modes (${failedCases.length})
${
  failedCases.length === 0
    ? "- Zero open failures across the golden evaluation suite."
    : failedCases
        .map(
          (f) =>
            `- **[${f.testCase.category}]** "${f.testCase.userPrompt.slice(0, 90)}..." — *Note:* ${f.testCase.failureNote}`
        )
        .join("\n")
}

## 5. Unit Economics at ${mau.toLocaleString()} MAU
- **Estimated Monthly Inference Cost:** $${economics.monthlyCostUsd.toLocaleString()}
- **Cost per 1,000 Active Users:** $${economics.costPer1kUsersUsd.toFixed(2)} / month
- **AI Inference % of Revenue:** ${economics.aiCostPctOfRevenue}%
- **Projected SaaS Gross Margin After AI:** ${economics.grossMarginAfterAi}%

## 6. Recommended Rollout Plan
- **Week 1 (Shadow Mode):** Run ${model.shortName} asynchronously alongside existing workflow; log silent disagreement rate.
- **Week 2 (10% Canary Cohort):** Ship behind feature flag with automated rollback if P95 latency exceeds ${metrics.p95LatencyMs + 300}ms or thumbs-down rate > 8%.
- **Week 3 (General Availability):** Expand to 100% of eligible users and add weekly golden-set regression checks to CI/CD.
`;
}
