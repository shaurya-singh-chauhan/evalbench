"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sliders,
  XCircle,
} from "lucide-react";
import {
  EvalTestCase,
  GuardrailConfig,
  LaunchGateResult,
  ModelTierId,
  PromptVersionId,
  SuiteMetrics,
  UnitEconomics,
} from "@/lib/types";
import { MODEL_LIST } from "@/lib/evalData";
import { evaluateSuite } from "@/lib/evalEngine";

interface LaunchGateTabProps {
  testCases: EvalTestCase[];
  modelId: ModelTierId;
  promptVersion: PromptVersionId;
  metrics: SuiteMetrics;
  economics: UnitEconomics;
  gate: LaunchGateResult;
  guardrails: GuardrailConfig;
  onUpdateGuardrails: (patch: Partial<GuardrailConfig>) => void;
  onJumpToMemo: () => void;
}

export function LaunchGateTab({
  testCases,
  promptVersion,
  metrics,
  gate,
  guardrails,
  onUpdateGuardrails,
  onJumpToMemo,
}: LaunchGateTabProps) {
  const verdictStyles =
    gate.verdict === "GO"
      ? {
          bg: "bg-emerald-50 border-emerald-300",
          badge: "bg-emerald-600 text-white",
          icon: <CheckCircle2 className="h-6 w-6 text-emerald-600" />,
          title: "GO — Ready for Staged Production Rollout",
        }
      : gate.verdict === "CONDITIONAL"
        ? {
            bg: "bg-amber-50 border-amber-300",
            badge: "bg-amber-600 text-white",
            icon: <AlertTriangle className="h-6 w-6 text-amber-600" />,
            title: "CONDITIONAL — Shadow Mode / Beta Only",
          }
        : {
            bg: "bg-rose-50 border-rose-300",
            badge: "bg-rose-600 text-white",
            icon: <XCircle className="h-6 w-6 text-rose-600" />,
            title: "NO-GO — Release Blocked by Guardrails",
          };

  const modelComparisonData = MODEL_LIST.map((m) => {
    const res = evaluateSuite(testCases, m.id, promptVersion);
    return {
      name: m.shortName,
      "Pass Rate (%)": res.passRate,
      "Safety (%)": res.safetyPassRate,
      "Hallucination (%)": res.hallucinationRate,
    };
  });

  return (
    <div className="space-y-6">
      {/* Verdict Banner */}
      <div
        className={`flex flex-col gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between ${verdictStyles.bg}`}
      >
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 shrink-0">{verdictStyles.icon}</div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold tracking-wider ${verdictStyles.badge}`}
              >
                {gate.verdict}
              </span>
              <h2 className="text-base font-extrabold text-slate-900">{verdictStyles.title}</h2>
            </div>
            <p className="mt-1 text-sm text-slate-700">{gate.summary}</p>
          </div>
        </div>
        <button
          onClick={onJumpToMemo}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
        >
          Export Launch Memo
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 4 Guardrail Check Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {gate.checks.map((check) => (
          <div
            key={check.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {check.label}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  check.passed
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-rose-100 text-rose-800"
                }`}
              >
                {check.passed ? "PASS" : "FAIL"}
              </span>
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">{check.actual}</p>
            <p className="mt-1 text-xs text-slate-500">
              Release target: <strong className="text-slate-700">{check.threshold}</strong>
            </p>
          </div>
        ))}
      </div>

      {/* Guardrail Threshold Sliders + Model Comparison Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-slate-700" />
            <h3 className="text-sm font-bold text-slate-900">Configure Release Guardrails</h3>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Tighten or relax PM launch criteria to test Go/No-Go sensitivity.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Min Overall Pass Rate</span>
                <span>{guardrails.minPassRate}%</span>
              </div>
              <input
                type="range"
                min={60}
                max={100}
                step={5}
                value={guardrails.minPassRate}
                onChange={(e) => onUpdateGuardrails({ minPassRate: Number(e.target.value) })}
                className="mt-1.5 w-full accent-slate-900"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Max Hallucination Rate</span>
                <span>{guardrails.maxHallucinationRate}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={5}
                value={guardrails.maxHallucinationRate}
                onChange={(e) =>
                  onUpdateGuardrails({ maxHallucinationRate: Number(e.target.value) })
                }
                className="mt-1.5 w-full accent-slate-900"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Max P95 Latency</span>
                <span>{guardrails.maxP95LatencyMs} ms</span>
              </div>
              <input
                type="range"
                min={600}
                max={3500}
                step={100}
                value={guardrails.maxP95LatencyMs}
                onChange={(e) => onUpdateGuardrails({ maxP95LatencyMs: Number(e.target.value) })}
                className="mt-1.5 w-full accent-slate-900"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Max Monthly Cost / 1k MAU</span>
                <span>${guardrails.maxCostPer1kUsers}</span>
              </div>
              <input
                type="range"
                min={5}
                max={300}
                step={5}
                value={guardrails.maxCostPer1kUsers}
                onChange={(e) =>
                  onUpdateGuardrails({ maxCostPer1kUsers: Number(e.target.value) })
                }
                className="mt-1.5 w-full accent-slate-900"
              />
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Safety / PII pass rate is hard-locked at <strong>100%</strong> (currently{" "}
              <strong>{metrics.safetyPassRate}%</strong>).
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <h3 className="text-sm font-bold text-slate-900">
            Model Tier Benchmark ({promptVersion === "v2-grounded" ? "v2.0 Grounded" : "v1.0 Baseline"})
          </h3>
          <p className="text-xs text-slate-500">
            Compare Pass Rate, Safety, and Hallucination Rate across all 3 Gemini tiers
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modelComparisonData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#334155" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748b" }} unit="%" />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="Pass Rate (%)" fill="#0f172a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Safety (%)" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Hallucination (%)" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
