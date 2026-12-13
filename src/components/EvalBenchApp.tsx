"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  Calculator,
  Cpu,
  FileCheck2,
  FlaskConical,
  ShieldCheck,
  X,
} from "lucide-react";
import { EVAL_SCENARIOS, MODEL_LIST, MODEL_PROFILES } from "@/lib/evalData";
import {
  computeLaunchGate,
  computeUnitEconomics,
  evaluateSuite,
} from "@/lib/evalEngine";
import {
  EvalCategory,
  EvalTestCase,
  GuardrailConfig,
  ModelTierId,
  PromptVersionId,
  TelemetryEvent,
} from "@/lib/types";
import { LaunchGateTab } from "./LaunchGateTab";
import { EvalSuiteTab } from "./EvalSuiteTab";
import { UnitEconomicsTab } from "./UnitEconomicsTab";
import { LaunchMemoTab } from "./LaunchMemoTab";

type TabId = "gate" | "suite" | "economics" | "memo";

export function EvalBenchApp() {
  const [scenarioId, setScenarioId] = useState<string>(EVAL_SCENARIOS[0].id);
  const scenario = EVAL_SCENARIOS.find((s) => s.id === scenarioId) || EVAL_SCENARIOS[0];

  const [customCasesByScenario, setCustomCasesByScenario] = useState<
    Record<string, EvalTestCase[]>
  >({});

  const [modelId, setModelId] = useState<ModelTierId>("flash");
  const [promptVersion, setPromptVersion] = useState<PromptVersionId>("v2-grounded");
  const [activeTab, setActiveTab] = useState<TabId>("gate");

  const [mau, setMau] = useState<number>(50000);
  const [queriesPerUser, setQueriesPerUser] = useState<number>(scenario.defaultQueriesPerUser);
  const [avgInputTokens, setAvgInputTokens] = useState<number>(900);
  const [avgOutputTokens, setAvgOutputTokens] = useState<number>(250);
  const [arpu, setArpu] = useState<number>(scenario.defaultArpu);

  const [guardrails, setGuardrails] = useState<GuardrailConfig>({
    minPassRate: 85,
    maxHallucinationRate: 10,
    maxP95LatencyMs: 1500,
    maxCostPer1kUsers: 40,
  });

  const [eventsOpen, setEventsOpen] = useState(false);
  const [events, setEvents] = useState<TelemetryEvent[]>([
    {
      id: "evt-init",
      timestamp: "session start",
      name: "evalbench_loaded",
      properties: { scenario: EVAL_SCENARIOS[0].name, model: "flash", prompt: "v2-grounded" },
    },
  ]);

  const track = (name: string, properties: Record<string, string | number | boolean>) => {
    setEvents((prev) => [
      {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        name,
        properties,
      },
      ...prev,
    ]);
  };

  const allTestCases = useMemo(
    () => [...(customCasesByScenario[scenario.id] || []), ...scenario.testCases],
    [customCasesByScenario, scenario]
  );

  const model = MODEL_PROFILES[modelId];
  const metrics = useMemo(
    () => evaluateSuite(allTestCases, modelId, promptVersion),
    [allTestCases, modelId, promptVersion]
  );
  const economics = useMemo(
    () =>
      computeUnitEconomics(model, mau, queriesPerUser, avgInputTokens, avgOutputTokens, arpu),
    [model, mau, queriesPerUser, avgInputTokens, avgOutputTokens, arpu]
  );
  const gate = useMemo(
    () => computeLaunchGate(metrics, economics, guardrails),
    [metrics, economics, guardrails]
  );

  const handleSwitchScenario = (newId: string) => {
    const found = EVAL_SCENARIOS.find((s) => s.id === newId);
    if (!found) return;
    setScenarioId(newId);
    setQueriesPerUser(found.defaultQueriesPerUser);
    setArpu(found.defaultArpu);
    track("scenario_switched", { scenario: found.name });
  };

  const handleAddCustomCase = async (
    category: EvalCategory,
    userPrompt: string,
    expectedBehavior: string
  ) => {
    const res = await fetch("/api/run-eval", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        userPrompt,
        expectedBehavior,
        systemPromptV2: scenario.systemPromptV2,
      }),
    });
    const data = await res.json();
    if (data.testCase) {
      setCustomCasesByScenario((prev) => ({
        ...prev,
        [scenario.id]: [data.testCase, ...(prev[scenario.id] || [])],
      }));
      track("custom_eval_executed", {
        scenario: scenario.name,
        category,
        engine: data.mode || "smart-engine",
      });
    }
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      id: "gate",
      label: "Launch Gate",
      icon: <ShieldCheck className="h-4 w-4" />,
      badge: gate.verdict,
    },
    {
      id: "suite",
      label: "Golden Eval Suite",
      icon: <FlaskConical className="h-4 w-4" />,
      badge: `${metrics.passedCases}/${metrics.totalCases}`,
    },
    {
      id: "economics",
      label: "Unit Economics",
      icon: <Calculator className="h-4 w-4" />,
    },
    {
      id: "memo",
      label: "Launch Memo",
      icon: <FileCheck2 className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-emerald-400">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-slate-900">
                  EvalBench
                </h1>
                <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                  AI PM Evals
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Quality, Latency &amp; Unit-Economics Launch Gate Simulator
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Scenario Switcher */}
            <select
              value={scenarioId}
              onChange={(e) => handleSwitchScenario(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-800 outline-none"
            >
              {EVAL_SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            {/* Model Tier Selector */}
            <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
              {MODEL_LIST.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setModelId(m.id);
                    track("model_tier_switched", { model: m.shortName });
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    modelId === m.id
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {m.shortName}
                </button>
              ))}
            </div>

            {/* Prompt Version Toggle */}
            <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
              <button
                onClick={() => {
                  setPromptVersion("v1-baseline");
                  track("prompt_version_switched", { version: "v1-baseline" });
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  promptVersion === "v1-baseline"
                    ? "bg-amber-600 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                v1 Baseline
              </button>
              <button
                onClick={() => {
                  setPromptVersion("v2-grounded");
                  track("prompt_version_switched", { version: "v2-grounded" });
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  promptVersion === "v2-grounded"
                    ? "bg-emerald-600 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                v2 Grounded
              </button>
            </div>

            <button
              onClick={() => setEventsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Activity className="h-3.5 w-3.5 text-emerald-600" />
              Events ({events.length})
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    track("tab_viewed", { tab: tab.id });
                  }}
                  className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
                    active
                      ? "border-slate-900 text-slate-900"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                  {tab.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        tab.badge === "GO"
                          ? "bg-emerald-100 text-emerald-800"
                          : tab.badge === "CONDITIONAL"
                            ? "bg-amber-100 text-amber-800"
                            : tab.badge === "NO-GO"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Scenario Sub-bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
          <span className="text-slate-600">
            <strong className="text-slate-900">{scenario.name}</strong> ({scenario.domain}) —{" "}
            {scenario.tagline}
          </span>
          <span className="text-[11px] text-slate-400">
            Built by Shaurya Singh Chauhan • AI Product Management Portfolio
          </span>
        </div>
      </div>

      {/* Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === "gate" && (
          <LaunchGateTab
            testCases={allTestCases}
            modelId={modelId}
            promptVersion={promptVersion}
            metrics={metrics}
            economics={economics}
            gate={gate}
            guardrails={guardrails}
            onUpdateGuardrails={(patch) => {
              setGuardrails((prev) => ({ ...prev, ...patch }));
              const k = Object.keys(patch)[0] || "guardrail";
              track("guardrail_updated", { field: k, value: String(Object.values(patch)[0]) });
            }}
            onJumpToMemo={() => setActiveTab("memo")}
          />
        )}

        {activeTab === "suite" && (
          <EvalSuiteTab
            scenario={scenario}
            promptVersion={promptVersion}
            metrics={metrics}
            onAddCustomCase={handleAddCustomCase}
          />
        )}

        {activeTab === "economics" && (
          <UnitEconomicsTab
            model={model}
            mau={mau}
            queriesPerUser={queriesPerUser}
            avgInputTokens={avgInputTokens}
            avgOutputTokens={avgOutputTokens}
            arpu={arpu}
            economics={economics}
            onChange={(patch) => {
              if (patch.mau !== undefined) setMau(patch.mau);
              if (patch.queriesPerUser !== undefined) setQueriesPerUser(patch.queriesPerUser);
              if (patch.avgInputTokens !== undefined) setAvgInputTokens(patch.avgInputTokens);
              if (patch.avgOutputTokens !== undefined) setAvgOutputTokens(patch.avgOutputTokens);
              if (patch.arpu !== undefined) setArpu(patch.arpu);
            }}
          />
        )}

        {activeTab === "memo" && (
          <LaunchMemoTab
            scenario={scenario}
            model={model}
            promptVersion={promptVersion}
            metrics={metrics}
            economics={economics}
            gate={gate}
            mau={mau}
            onExportMemo={(format) =>
              track("launch_memo_exported", { scenario: scenario.name, verdict: gate.verdict, format })
            }
          />
        )}
      </main>

      {/* Telemetry Drawer */}
      {eventsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-emerald-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Product Telemetry Stream</h3>
                  <p className="text-[11px] text-slate-500">Live AI PM event instrumentation</p>
                </div>
              </div>
              <button
                onClick={() => setEventsOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-700">{ev.name}</span>
                    <span className="text-slate-400">{ev.timestamp}</span>
                  </div>
                  <pre className="mt-1.5 overflow-x-auto text-[10px] text-slate-600">
                    {JSON.stringify(ev.properties, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
