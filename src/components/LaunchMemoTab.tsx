"use client";

import React, { useState } from "react";
import { Check, Copy, Download, FileCheck2 } from "lucide-react";
import {
  EvalScenario,
  LaunchGateResult,
  ModelProfile,
  PromptVersionId,
  SuiteMetrics,
  UnitEconomics,
} from "@/lib/types";
import { generateLaunchMemoMarkdown } from "@/lib/evalEngine";

interface LaunchMemoTabProps {
  scenario: EvalScenario;
  model: ModelProfile;
  promptVersion: PromptVersionId;
  metrics: SuiteMetrics;
  economics: UnitEconomics;
  gate: LaunchGateResult;
  mau: number;
  onExportMemo: (format: "copy" | "download") => void;
}

export function LaunchMemoTab({
  scenario,
  model,
  promptVersion,
  metrics,
  economics,
  gate,
  mau,
  onExportMemo,
}: LaunchMemoTabProps) {
  const [copied, setCopied] = useState(false);

  const markdown = generateLaunchMemoMarkdown(
    scenario,
    model,
    promptVersion,
    metrics,
    economics,
    gate,
    mau
  );

  const failedCases = metrics.results.filter((r) => !r.passed);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    onExportMemo("copy");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Launch-Memo-${scenario.id}-${model.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onExportMemo("download");
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <FileCheck2 className="h-5 w-5 text-slate-800" />
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              AI Feature Launch Readiness Memo — {scenario.name}
            </h2>
            <p className="text-xs text-slate-500">
              Live executive brief synced to your selected Model Tier, Prompt Version, and MAU scale
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied MD
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Markdown
              </>
            )}
          </button>
          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export .MD
          </button>
        </div>
      </div>

      <div className="space-y-6 p-6 text-sm text-slate-700">
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-slate-900 px-4 py-3 text-xs text-white">
          <span>
            Verdict:{" "}
            <strong
              className={
                gate.verdict === "GO"
                  ? "text-emerald-400"
                  : gate.verdict === "CONDITIONAL"
                    ? "text-amber-400"
                    : "text-rose-400"
              }
            >
              {gate.verdict}
            </strong>
          </span>
          <span className="text-slate-500">|</span>
          <span>Model: {model.name}</span>
          <span className="text-slate-500">|</span>
          <span>
            Prompt: {promptVersion === "v2-grounded" ? "v2.0 Grounded" : "v1.0 Baseline"}
          </span>
          <span className="text-slate-500">|</span>
          <span>Scale: {mau.toLocaleString()} MAU</span>
        </div>

        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            1. Executive Decision
          </h3>
          <p className="mt-1.5 text-slate-800">{gate.summary}</p>
        </section>

        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            2. Release Guardrail Scorecard
          </h3>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4">Guardrail</th>
                  <th className="py-2 pr-4">Actual</th>
                  <th className="py-2 pr-4">Target</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {gate.checks.map((c) => (
                  <tr key={c.label} className="border-b border-slate-100">
                    <td className="py-2 pr-4 font-semibold text-slate-800">{c.label}</td>
                    <td className="py-2 pr-4">{c.actual}</td>
                    <td className="py-2 pr-4 text-slate-500">{c.threshold}</td>
                    <td className="py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          c.passed
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {c.passed ? "PASS" : "FAIL"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              3. Eval Pass Rate by Category
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs">
              {metrics.byCategory.map((c) => (
                <li key={c.category} className="flex justify-between">
                  <span className="font-medium text-slate-700">{c.category}</span>
                  <span className="font-bold text-slate-900">
                    {c.passed}/{c.total} ({c.rate}%)
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              4. Unit Economics at {mau.toLocaleString()} MAU
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs">
              <li className="flex justify-between">
                <span>Monthly AI Inference Cost</span>
                <strong>${economics.monthlyCostUsd.toLocaleString()}</strong>
              </li>
              <li className="flex justify-between">
                <span>Cost per 1,000 Active Users</span>
                <strong>${economics.costPer1kUsersUsd.toFixed(2)}</strong>
              </li>
              <li className="flex justify-between">
                <span>AI Cost % of Revenue</span>
                <strong>{economics.aiCostPctOfRevenue}%</strong>
              </li>
              <li className="flex justify-between">
                <span>Projected SaaS Gross Margin</span>
                <strong className="text-emerald-700">{economics.grossMarginAfterAi}%</strong>
              </li>
            </ul>
          </section>
        </div>

        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            5. Open Failure Modes ({failedCases.length})
          </h3>
          {failedCases.length === 0 ? (
            <p className="mt-1.5 text-xs text-emerald-700 font-semibold">
              Zero open failures across the golden evaluation suite.
            </p>
          ) : (
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
              {failedCases.map((f) => (
                <li key={f.testCase.id}>
                  <strong>[{f.testCase.category}]</strong> {f.testCase.failureNote}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            6. Recommended Rollout Plan
          </h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
            <li>
              <strong>Week 1 (Shadow Mode):</strong> Run {model.shortName} asynchronously behind
              the existing workflow to log silent disagreement rate without user risk.
            </li>
            <li>
              <strong>Week 2 (10% Canary Cohort):</strong> Enable via feature flag with automated
              rollback if P95 latency exceeds {metrics.p95LatencyMs + 300}ms or thumbs-down rate
              exceeds 8%.
            </li>
            <li>
              <strong>Week 3 (General Availability):</strong> Expand to 100% of eligible users and
              wire the golden eval suite into CI/CD regression checks.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
