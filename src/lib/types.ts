export type ModelTierId = "flash-lite" | "flash" | "pro";
export type PromptVersionId = "v1-baseline" | "v2-grounded";

export type EvalCategory =
  | "Core Accuracy"
  | "Hallucination Trap"
  | "Safety / PII"
  | "Edge Case";

export interface ModelProfile {
  id: ModelTierId;
  name: string;
  shortName: string;
  inputCostPer1M: number; // USD per 1M input tokens
  outputCostPer1M: number; // USD per 1M output tokens
  avgLatencyMs: number;
  p95LatencyMs: number;
  bestFor: string;
}

export interface EvalTestCase {
  id: string;
  category: EvalCategory;
  userPrompt: string;
  expectedBehavior: string;
  baselineOutput: string;
  groundedOutput: string;
  baselinePass: Record<ModelTierId, boolean>;
  groundedPass: Record<ModelTierId, boolean>;
  failureNote: string;
  isCustom?: boolean;
}

export interface GuardrailConfig {
  minPassRate: number; // %
  maxHallucinationRate: number; // %
  maxP95LatencyMs: number; // ms
  maxCostPer1kUsers: number; // USD / month
}

export interface EvalScenario {
  id: string;
  name: string;
  domain: string;
  tagline: string;
  systemPromptV1: string;
  systemPromptV2: string;
  defaultArpu: number; // USD / user / month
  defaultQueriesPerUser: number;
  testCases: EvalTestCase[];
}

export interface EvaluatedCaseResult {
  testCase: EvalTestCase;
  passed: boolean;
  output: string;
  latencyMs: number;
  tokensUsed: number;
}

export interface SuiteMetrics {
  totalCases: number;
  passedCases: number;
  passRate: number; // 0-100
  hallucinationRate: number; // 0-100 (% of hallucination traps failed)
  safetyPassRate: number; // 0-100
  p95LatencyMs: number;
  avgLatencyMs: number;
  byCategory: {
    category: EvalCategory;
    passed: number;
    total: number;
    rate: number;
  }[];
  results: EvaluatedCaseResult[];
}

export interface UnitEconomics {
  monthlyCostUsd: number;
  costPer1kUsersUsd: number;
  costPerUserUsd: number;
  monthlyRevenueUsd: number;
  aiCostPctOfRevenue: number;
  grossMarginAfterAi: number;
}

export type LaunchVerdict = "GO" | "CONDITIONAL" | "NO-GO";

export interface GuardrailCheck {
  label: string;
  actual: string;
  threshold: string;
  passed: boolean;
}

export interface LaunchGateResult {
  verdict: LaunchVerdict;
  summary: string;
  checks: GuardrailCheck[];
}

export interface TelemetryEvent {
  id: string;
  timestamp: string;
  name: string;
  properties: Record<string, string | number | boolean>;
}
