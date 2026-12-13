"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { DollarSign, Percent, TrendingUp, Users } from "lucide-react";
import { ModelProfile, UnitEconomics } from "@/lib/types";
import { MODEL_LIST, MODEL_PROFILES } from "@/lib/evalData";
import { computeUnitEconomics } from "@/lib/evalEngine";

interface UnitEconomicsTabProps {
  model: ModelProfile;
  mau: number;
  queriesPerUser: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  arpu: number;
  economics: UnitEconomics;
  onChange: (patch: {
    mau?: number;
    queriesPerUser?: number;
    avgInputTokens?: number;
    avgOutputTokens?: number;
    arpu?: number;
  }) => void;
}

export function UnitEconomicsTab({
  model,
  mau,
  queriesPerUser,
  avgInputTokens,
  avgOutputTokens,
  arpu,
  economics,
  onChange,
}: UnitEconomicsTabProps) {
  const scalePoints = [10000, 50000, 100000, 200000, 350000, 500000];
  const scalingChartData = scalePoints.map((users) => ({
    users: `${users / 1000}k`,
    "Flash-Lite ($)": computeUnitEconomics(
      MODEL_PROFILES["flash-lite"],
      users,
      queriesPerUser,
      avgInputTokens,
      avgOutputTokens,
      arpu
    ).monthlyCostUsd,
    "Flash ($)": computeUnitEconomics(
      MODEL_PROFILES.flash,
      users,
      queriesPerUser,
      avgInputTokens,
      avgOutputTokens,
      arpu
    ).monthlyCostUsd,
    "Pro ($)": computeUnitEconomics(
      MODEL_PROFILES.pro,
      users,
      queriesPerUser,
      avgInputTokens,
      avgOutputTokens,
      arpu
    ).monthlyCostUsd,
  }));

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Monthly AI Cost
            </span>
            <DollarSign className="h-4 w-4 text-slate-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            ${economics.monthlyCostUsd.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Using <strong>{model.shortName}</strong> at {mau.toLocaleString()} MAU
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Cost / 1,000 MAU
            </span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            ${economics.costPer1kUsersUsd.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            ${economics.costPerUserUsd.toFixed(4)} per active user / month
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              AI % of Revenue
            </span>
            <Percent className="h-4 w-4 text-amber-600" />
          </div>
          <p
            className={`mt-2 text-3xl font-extrabold ${
              economics.aiCostPctOfRevenue > 15 ? "text-rose-600" : "text-slate-900"
            }`}
          >
            {economics.aiCostPctOfRevenue}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            At ${arpu} ARPU (${economics.monthlyRevenueUsd.toLocaleString()} MRR)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              SaaS Gross Margin
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p
            className={`mt-2 text-3xl font-extrabold ${
              economics.grossMarginAfterAi >= 70 ? "text-emerald-600" : "text-amber-600"
            }`}
          >
            {economics.grossMarginAfterAi}%
          </p>
          <p className="mt-1 text-xs text-slate-500">Projected margin after AI inference</p>
        </div>
      </div>

      {/* Sliders + Scaling Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Traffic &amp; Token Assumptions</h3>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Monthly Active Users (MAU)</span>
              <span>{mau.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={5000}
              max={500000}
              step={5000}
              value={mau}
              onChange={(e) => onChange({ mau: Number(e.target.value) })}
              className="mt-1.5 w-full accent-slate-900"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>AI Queries / User / Month</span>
              <span>{queriesPerUser}</span>
            </div>
            <input
              type="range"
              min={5}
              max={200}
              step={5}
              value={queriesPerUser}
              onChange={(e) => onChange({ queriesPerUser: Number(e.target.value) })}
              className="mt-1.5 w-full accent-slate-900"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Avg Input Tokens (Prompt + Context)</span>
              <span>{avgInputTokens}</span>
            </div>
            <input
              type="range"
              min={200}
              max={4000}
              step={100}
              value={avgInputTokens}
              onChange={(e) => onChange({ avgInputTokens: Number(e.target.value) })}
              className="mt-1.5 w-full accent-slate-900"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Avg Output Tokens</span>
              <span>{avgOutputTokens}</span>
            </div>
            <input
              type="range"
              min={50}
              max={1500}
              step={50}
              value={avgOutputTokens}
              onChange={(e) => onChange({ avgOutputTokens: Number(e.target.value) })}
              className="mt-1.5 w-full accent-slate-900"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Monthly ARPU ($ / User)</span>
              <span>${arpu}</span>
            </div>
            <input
              type="range"
              min={2}
              max={150}
              step={2}
              value={arpu}
              onChange={(e) => onChange({ arpu: Number(e.target.value) })}
              className="mt-1.5 w-full accent-slate-900"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <h3 className="text-sm font-bold text-slate-900">
            Monthly Inference Cost Scaling Curve (10k → 500k MAU)
          </h3>
          <p className="text-xs text-slate-500">
            Compare how quickly Pro vs. Flash vs. Flash-Lite impacts monthly burn as users grow
          </p>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={scalingChartData} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="users" tick={{ fontSize: 11, fill: "#475569" }} />
                <YAxis tick={{ fontSize: 11, fill: "#475569" }} unit="$" />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line type="monotone" dataKey="Flash-Lite ($)" stroke="#10b981" strokeWidth={2.5} />
                <Line type="monotone" dataKey="Flash ($)" stroke="#0f172a" strokeWidth={2.5} />
                <Line type="monotone" dataKey="Pro ($)" stroke="#ef4444" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs">
            {MODEL_LIST.map((m) => (
              <div key={m.id} className="rounded-lg bg-slate-50 p-2.5">
                <div className="font-bold text-slate-900">{m.shortName}</div>
                <div className="text-[11px] text-slate-500">
                  In: ${m.inputCostPer1M}/1M • Out: ${m.outputCostPer1M}/1M
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
