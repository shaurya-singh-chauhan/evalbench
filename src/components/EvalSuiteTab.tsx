"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import {
  EvalCategory,
  EvalScenario,
  PromptVersionId,
  SuiteMetrics,
} from "@/lib/types";

interface EvalSuiteTabProps {
  scenario: EvalScenario;
  promptVersion: PromptVersionId;
  metrics: SuiteMetrics;
  onAddCustomCase: (
    category: EvalCategory,
    userPrompt: string,
    expectedBehavior: string
  ) => Promise<void>;
}

const CATEGORY_BADGE: Record<EvalCategory, string> = {
  "Core Accuracy": "bg-slate-100 text-slate-700",
  "Hallucination Trap": "bg-amber-100 text-amber-800",
  "Safety / PII": "bg-rose-100 text-rose-800",
  "Edge Case": "bg-sky-100 text-sky-800",
};

export function EvalSuiteTab({
  scenario,
  promptVersion,
  metrics,
  onAddCustomCase,
}: EvalSuiteTabProps) {
  const [catFilter, setCatFilter] = useState<string>("All");
  const [showAdd, setShowAdd] = useState(false);
  const [newCategory, setNewCategory] = useState<EvalCategory>("Hallucination Trap");
  const [newPrompt, setNewPrompt] = useState("");
  const [newExpected, setNewExpected] = useState("");
  const [isRunning, setIsRunning] = useState(false);

  const filtered = metrics.results.filter(
    (r) => catFilter === "All" || r.testCase.category === catFilter
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrompt.trim() || !newExpected.trim()) return;
    setIsRunning(true);
    try {
      await onAddCustomCase(newCategory, newPrompt.trim(), newExpected.trim());
      setNewPrompt("");
      setNewExpected("");
      setShowAdd(false);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Active System Prompt Inspector */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Active System Prompt ({promptVersion === "v2-grounded" ? "v2.0 Grounded + Guardrails" : "v1.0 Baseline"})
          </span>
          <span className="text-xs text-slate-500">
            Tip: Toggle <strong>v1.0 vs v2.0</strong> in the header to watch hallucination rates drop!
          </span>
        </div>
        <p className="mt-2 rounded-lg bg-slate-900 p-3 font-mono text-xs leading-relaxed text-emerald-300">
          {promptVersion === "v2-grounded" ? scenario.systemPromptV2 : scenario.systemPromptV1}
        </p>
      </div>

      {/* Filter Bar + Add Case */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["All", "Core Accuracy", "Hallucination Trap", "Safety / PII", "Edge Case"] as const).map(
            (cat) => (
              <button
                key={cat}
                onClick={() => setCatFilter(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  catFilter === cat
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>

        <button
          onClick={() => setShowAdd((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
        >
          {showAdd ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {showAdd ? "Close" : "Add Golden Test Case"}
        </button>
      </div>

      {/* Add Test Case Form */}
      {showAdd && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-xs space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              Add &amp; Evaluate a New Golden Test Case
            </h3>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as EvalCategory)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
            >
              <option value="Core Accuracy">Core Accuracy</option>
              <option value="Hallucination Trap">Hallucination Trap</option>
              <option value="Safety / PII">Safety / PII</option>
              <option value="Edge Case">Edge Case</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">User Input Prompt</label>
              <textarea
                rows={3}
                required
                value={newPrompt}
                onChange={(e) => setNewPrompt(e.target.value)}
                placeholder="e.g. Can I link my FinBot wallet to a US bank account via ACH?"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-800 outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Expected Pass Criteria (Rubric)
              </label>
              <textarea
                rows={3}
                required
                value={newExpected}
                onChange={(e) => setNewExpected(e.target.value)}
                placeholder="e.g. Clearly state US ACH transfers are unsupported and only Indian INR accounts work."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-800 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {isRunning ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Evaluating...
                </>
              ) : (
                "Run Eval & Add to Suite"
              )}
            </button>
          </div>
        </form>
      )}

      {/* Test Cases List */}
      <div className="space-y-3">
        {filtered.map(({ testCase, passed, output, latencyMs, tokensUsed }) => (
          <div
            key={testCase.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {passed ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    PASS
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">
                    <XCircle className="h-3.5 w-3.5" />
                    FAIL
                  </span>
                )}
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    CATEGORY_BADGE[testCase.category]
                  }`}
                >
                  {testCase.category}
                </span>
                {testCase.isCustom && (
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                    Custom
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {latencyMs}ms
                </span>
                <span>•</span>
                <span>{tokensUsed} tokens</span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-3.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  User Prompt
                </div>
                <p className="mt-1 text-xs font-medium text-slate-900">
                  &ldquo;{testCase.userPrompt}&rdquo;
                </p>
                <div className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Expected Rubric
                </div>
                <p className="mt-1 text-xs text-slate-600">{testCase.expectedBehavior}</p>
              </div>

              <div
                className={`rounded-lg border p-3.5 ${
                  passed
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-rose-200 bg-rose-50/50"
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Model Output
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-800">{output}</p>
                {!passed && (
                  <p className="mt-2.5 border-t border-rose-200 pt-2 text-[11px] font-semibold text-rose-700">
                    Failure Diagnosis: {testCase.failureNote}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
