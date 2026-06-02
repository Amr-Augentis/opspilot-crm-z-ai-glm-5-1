import { useMemo } from "react";
import { useApp } from "../hooks/useAppStore";
import type { DealStage } from "../types";

const STAGES: DealStage[] = ["qualified", "proposal", "negotiation", "won", "lost"];

export default function Analytics() {
  const { getFilteredDeals, getFilteredTasks, getFilteredContacts } = useApp();
  const deals = getFilteredDeals();
  const tasks = getFilteredTasks();
  const contacts = getFilteredContacts();

  const pipelineConversion = useMemo(() => {
    const results: { stage: DealStage; count: number; rate: number }[] = [];
    const total = deals.length || 1;
    for (const stage of STAGES) {
      const count = deals.filter((d) => d.stage === stage).length;
      results.push({ stage, count, rate: (count / total) * 100 });
    }
    return results;
  }, [deals]);

  const overdueTaskRate = useMemo(() => {
    const openTasks = tasks.filter((t) => t.status === "open");
    const today = new Date().toISOString().split("T")[0];
    const overdue = openTasks.filter((t) => t.due_date && t.due_date < today).length;
    return openTasks.length > 0 ? (overdue / openTasks.length) * 100 : 0;
  }, [tasks]);

  const avgDaysSinceContact = useMemo(() => {
    const now = Date.now();
    const withDates = contacts.filter((c) => c.last_contacted_at);
    if (withDates.length === 0) return 0;
    const totalDays = withDates.reduce((sum, c) => {
      return sum + (now - new Date(c.last_contacted_at!).getTime()) / 86400000;
    }, 0);
    return Math.round(totalDays / withDates.length);
  }, [contacts]);

  const riskDistribution = useMemo(() => {
    return {
      high: contacts.filter((c) => (c.risk_score ?? 0) >= 60).length,
      medium: contacts.filter((c) => (c.risk_score ?? 0) >= 30 && (c.risk_score ?? 0) < 60).length,
      low: contacts.filter((c) => (c.risk_score ?? 0) < 30).length,
    };
  }, [contacts]);

  const maxConversionCount = Math.max(...pipelineConversion.map((p) => p.count), 1);
  const maxRiskCount = Math.max(riskDistribution.high, riskDistribution.medium, riskDistribution.low, 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-4">
          <p className="text-xs font-medium text-gray-500 uppercase">Pipeline Conversion</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {pipelineConversion.find((p) => p.stage === "won")?.rate.toFixed(0) ?? 0}%
          </p>
          <p className="text-xs text-gray-400">won rate</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-gray-500 uppercase">Overdue Task Rate</p>
          <p className={`mt-1 text-2xl font-bold ${overdueTaskRate > 30 ? "text-red-600" : "text-gray-900"}`}>
            {overdueTaskRate.toFixed(0)}%
          </p>
          <p className="text-xs text-gray-400">of open tasks overdue</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-gray-500 uppercase">Avg Days Since Contact</p>
          <p className={`mt-1 text-2xl font-bold ${avgDaysSinceContact > 14 ? "text-yellow-600" : "text-gray-900"}`}>
            {avgDaysSinceContact}
          </p>
          <p className="text-xs text-gray-400">days average</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Pipeline Conversion by Stage</h3>
          <div className="space-y-3">
            {pipelineConversion.map((p) => (
              <div key={p.stage}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-700 capitalize">{p.stage}</span>
                  <span className="text-gray-500">
                    {p.count} deal{p.count !== 1 ? "s" : ""} ({p.rate.toFixed(0)}%)
                  </span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      p.stage === "won"
                        ? "bg-green-500"
                        : p.stage === "lost"
                        ? "bg-red-400"
                        : "bg-accent-500"
                    }`}
                    style={{
                      width: `${(p.count / maxConversionCount) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Customer Risk Distribution</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-gray-700">High Risk</span>
                <span className="text-gray-500">{riskDistribution.high}</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-500 rounded-full transition-all"
                  style={{ width: `${(riskDistribution.high / maxRiskCount) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-gray-700">Medium Risk</span>
                <span className="text-gray-500">{riskDistribution.medium}</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-400 rounded-full transition-all"
                  style={{ width: `${(riskDistribution.medium / maxRiskCount) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-gray-700">Low Risk</span>
                <span className="text-gray-500">{riskDistribution.low}</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full transition-all"
                  style={{ width: `${(riskDistribution.low / maxRiskCount) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Risk Breakdown</h4>
            <div className="flex items-end gap-1 h-24">
              {contacts.slice(0, 10).map((c) => (
                <div
                  key={c.id}
                  className="flex-1 rounded-t transition-all"
                  style={{
                    height: `${(c.risk_score ?? 0)}%`,
                    backgroundColor: (c.risk_score ?? 0) >= 60 ? "#ef4444" : (c.risk_score ?? 0) >= 30 ? "#facc15" : "#22c55e",
                  }}
                  title={`${c.name}: ${c.risk_score}`}
                />
              ))}
            </div>
            <div className="flex gap-1 mt-1">
              {contacts.slice(0, 10).map((c) => (
                <div key={c.id} className="flex-1 text-center text-[8px] text-gray-400 truncate">
                  {c.name.split(" ")[0]}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
