import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useApi } from "../hooks/useApi";
import { analyticsApi, statsApi } from "../api/matchApi";
import Spinner from "../components/common/Spinner";
import Badge from "../components/common/Badge";
import EmptyState from "../components/common/EmptyState";
import PerformanceLineChart from "../components/analytics/PerformanceLineChart";
import MonthlyBarChart from "../components/analytics/MonthlyBarChart";
import CoachComparison from "../components/analytics/CoachComparison";
import "../components/analytics/ChartSetup";

const METRIC_LABELS = {
  matchRating: "Match rating",
  goals: "Goals",
  assists: "Assists",
  passAccuracy: "Pass accuracy",
  shots: "Shots",
  tackles: "Tackles",
};

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [metric, setMetric] = useState("matchRating");

  const trends = useApi(() => analyticsApi.trends(), []);
  const monthly = useApi(() => statsApi.monthly(), []);

  const selectedTrend = trends.data?.trends?.find((t) => t.metric === metric);
  const availableMetrics = trends.data?.trends?.map((t) => t.metric) || [];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-accent-lime">Analytics</p>
        <h1 className="mt-1 font-display text-5xl text-ink">Performance trends</h1>
      </div>

      {trends.loading ? (
        <div className="flex justify-center py-20"><Spinner size={32} /></div>
      ) : !trends.data?.trends?.length ? (
        <EmptyState
          title="Not enough data yet"
          message="Log a few matches from your dashboard and your trend analysis will appear here."
        />
      ) : (
        <>
          {trends.data.overallVerdict && (
            <div className="card mb-6 border-accent-lime/20">
              <p className="text-xs uppercase tracking-wider text-ink-muted">AI read on your season</p>
              <p className="mt-1 text-ink">{trends.data.overallVerdict}</p>
            </div>
          )}

          {/* Metric selector + trend chart */}
          <div className="card mb-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl text-ink">{METRIC_LABELS[metric] || metric}</h2>
              <div className="flex items-center gap-3">
                {selectedTrend && <Badge variant={selectedTrend.direction}>{selectedTrend.direction}</Badge>}
                <select className="input-field w-auto py-1.5 text-sm" value={metric} onChange={(e) => setMetric(e.target.value)}>
                  {availableMetrics.map((m) => (
                    <option key={m} value={m}>{METRIC_LABELS[m] || m}</option>
                  ))}
                </select>
              </div>
            </div>
            {selectedTrend && (
              <PerformanceLineChart
                labels={selectedTrend.dates}
                values={selectedTrend.values}
                trendLine={selectedTrend.trendLine}
                label={METRIC_LABELS[metric] || metric}
              />
            )}
          </div>

          {/* Monthly */}
          {monthly.data?.monthly?.length > 0 && (
            <div className="card mb-6">
              <h2 className="mb-4 font-display text-2xl text-ink">Monthly output</h2>
              <MonthlyBarChart monthly={monthly.data.monthly} />
            </div>
          )}

          {/* Trend grid */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {trends.data.trends.map((t) => (
              <div key={t.metric} className="card flex items-center justify-between">
                <div>
                  <p className="text-sm text-ink">{METRIC_LABELS[t.metric] || t.metric}</p>
                  <p className="font-display text-3xl text-ink">{t.currentAverage}</p>
                </div>
                <Badge variant={t.direction}>{t.direction}</Badge>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Coach-only comparison tool */}
      {(user?.role === "COACH" || user?.role === "ADMIN") && (
        <div className="mt-10">
          <h2 className="mb-4 font-display text-3xl text-ink">Compare players</h2>
          <CoachComparison />
        </div>
      )}
    </div>
  );
}
