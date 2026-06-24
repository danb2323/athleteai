import { useState, useEffect } from "react";
import { userApi } from "../../api/userApi";
import { analyticsApi } from "../../api/matchApi";
import { useToast } from "../../context/ToastContext";
import Spinner from "../common/Spinner";
import ComparisonRadarChart from "./ComparisonRadarChart";

// Coach/admin tool: pick two or more athletes and render a normalized
// radar comparison + a ranked form-score table (computed by the Python
// analytics service).
export default function CoachComparison() {
  const toast = useToast();
  const [athletes, setAthletes] = useState([]);
  const [selected, setSelected] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    userApi
      .list({ role: "ATHLETE", limit: 100 })
      .then((res) => setAthletes(res.data.data.users))
      .catch(() => toast.error("Could not load athletes"));
  }, [toast]);

  const toggle = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const runComparison = async () => {
    if (selected.length < 2) {
      toast.error("Select at least two athletes");
      return;
    }
    setLoading(true);
    try {
      const res = await analyticsApi.compare(selected);
      setResult(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Comparison failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="mb-4 flex flex-wrap gap-2">
        {athletes.map((a) => {
          const name = a.profile ? `${a.profile.firstName} ${a.profile.lastName}` : a.email;
          const active = selected.includes(a.id);
          return (
            <button
              key={a.id}
              onClick={() => toggle(a.id)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                active
                  ? "border-accent-lime bg-accent-lime/15 text-accent-lime"
                  : "border-base-border text-ink-muted hover:text-ink"
              }`}
            >
              {name}
            </button>
          );
        })}
        {athletes.length === 0 && <p className="text-sm text-ink-muted">No athletes found.</p>}
      </div>

      <button onClick={runComparison} className="btn-primary" disabled={loading}>
        {loading ? <Spinner /> : `Compare ${selected.length || ""} players`}
      </button>

      {result && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <ComparisonRadarChart players={result.players.filter((p) => p.matches > 0)} />
          <div className="overflow-hidden rounded-lg border border-base-border">
            <table className="w-full text-sm">
              <thead className="bg-base-raised text-left text-xs uppercase text-ink-muted">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Player</th>
                  <th className="px-3 py-2 text-center">Rating</th>
                  <th className="px-3 py-2 text-center">Form</th>
                </tr>
              </thead>
              <tbody>
                {result.players.map((p, i) => (
                  <tr key={p.id} className="border-t border-base-border">
                    <td className="px-3 py-2 text-ink-faint">{i + 1}</td>
                    <td className="px-3 py-2 text-ink">{p.name}</td>
                    <td className="px-3 py-2 text-center">{p.avgRating ?? "—"}</td>
                    <td className="px-3 py-2 text-center font-semibold text-accent-lime">{p.formScore ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
