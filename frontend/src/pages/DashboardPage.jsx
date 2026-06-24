import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";
import { statsApi, matchApi } from "../api/matchApi";
import StatCard from "../components/common/StatCard";
import Badge from "../components/common/Badge";
import Modal from "../components/common/Modal";
import Spinner from "../components/common/Spinner";
import EmptyState from "../components/common/EmptyState";
import MatchForm from "../components/analytics/MatchForm";
import "../components/analytics/ChartSetup";

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const summary = useApi(() => statsApi.summary(), []);
  const matches = useApi(() => matchApi.list({ limit: 10 }), []);

  const firstName = user?.profile?.firstName || "there";

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      await matchApi.create(payload);
      toast.success("Match logged");
      setModalOpen(false);
      summary.refetch();
      matches.refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not log match");
    } finally {
      setSubmitting(false);
    }
  };

  const s = summary.data;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent-lime">Dashboard</p>
          <h1 className="mt-1 font-display text-5xl text-ink">Hey, {firstName}</h1>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">+ Log match</button>
      </div>

      {summary.loading ? (
        <div className="flex justify-center py-20"><Spinner size={32} /></div>
      ) : s && s.totalMatches > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard accent label="Matches" value={s.totalMatches} sublabel="logged this season" />
            <StatCard label="Avg rating" value={s.averages.rating} sublabel="out of 10" />
            <StatCard label="Goals" value={s.totals.goals} sublabel={`${s.averages.goalsPerMatch}/match`} />
            <StatCard label="Assists" value={s.totals.assists} sublabel={`${s.averages.assistsPerMatch}/match`} />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <StatCard label="Pass accuracy" value={`${s.passAccuracy}%`} />
            <StatCard label="Minutes" value={s.totals.minutesPlayed} sublabel={`${s.averages.minutesPerMatch}/match`} />
            <StatCard label="Tackles" value={s.totals.tackles} />
          </div>

          {/* Recent form */}
          <div className="mt-8">
            <h2 className="mb-3 font-display text-2xl text-ink">Recent form</h2>
            <div className="flex gap-2">
              {s.recentForm.map((r, i) => (
                <div key={i} className="flex flex-1 flex-col items-center rounded-md border border-base-border bg-base-surface py-3">
                  <span className="font-display text-2xl text-accent-lime">{r}</span>
                  <span className="text-xs text-ink-faint">rating</span>
                </div>
              ))}
            </div>
          </div>

          {/* Match history */}
          <div className="mt-8">
            <h2 className="mb-3 font-display text-2xl text-ink">Match history</h2>
            <div className="overflow-hidden rounded-xl border border-base-border">
              <table className="w-full text-sm">
                <thead className="bg-base-raised text-left text-xs uppercase tracking-wider text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Opponent</th>
                    <th className="px-4 py-3 text-center">G</th>
                    <th className="px-4 py-3 text-center">A</th>
                    <th className="px-4 py-3 text-center">Min</th>
                    <th className="px-4 py-3 text-center">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {matches.data?.matches.map((m) => (
                    <tr key={m.id} className="border-t border-base-border">
                      <td className="px-4 py-3 text-ink-muted">{new Date(m.matchDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-ink">{m.opponent}</td>
                      <td className="px-4 py-3 text-center">{m.statistics?.goals ?? 0}</td>
                      <td className="px-4 py-3 text-center">{m.statistics?.assists ?? 0}</td>
                      <td className="px-4 py-3 text-center">{m.statistics?.minutesPlayed ?? 0}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-semibold text-accent-lime">{m.statistics?.matchRating ?? "—"}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <EmptyState
          title="No matches yet"
          message="Log your first match to start building your performance profile and unlock trends and AI coaching."
          action={<button onClick={() => setModalOpen(true)} className="btn-primary">Log your first match</button>}
        />
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log a match">
        <MatchForm onSubmit={handleCreate} submitting={submitting} />
      </Modal>
    </div>
  );
}
