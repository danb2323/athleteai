import { useState } from "react";
import Spinner from "../common/Spinner";

const NUMERIC_FIELDS = [
  { key: "minutesPlayed", label: "Minutes played", max: 120 },
  { key: "goals", label: "Goals" },
  { key: "assists", label: "Assists" },
  { key: "shots", label: "Shots" },
  { key: "shotsOnTarget", label: "Shots on target" },
  { key: "passesAttempted", label: "Passes attempted" },
  { key: "passesCompleted", label: "Passes completed" },
  { key: "tackles", label: "Tackles" },
  { key: "interceptions", label: "Interceptions" },
  { key: "duelsWon", label: "Duels won" },
];

const emptyStats = NUMERIC_FIELDS.reduce((acc, f) => ({ ...acc, [f.key]: 0 }), {
  distanceKm: 0,
  matchRating: 6.5,
});

// Controlled form for logging a match + its statistics in one submission.
export default function MatchForm({ onSubmit, submitting }) {
  const [meta, setMeta] = useState({
    opponent: "",
    matchDate: new Date().toISOString().slice(0, 10),
    competition: "",
    isHome: true,
    result: "",
  });
  const [stats, setStats] = useState(emptyStats);

  const setStat = (key, value) =>
    setStats((s) => ({ ...s, [key]: value === "" ? "" : Number(value) }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanStats = Object.fromEntries(
      Object.entries(stats).map(([k, v]) => [k, v === "" ? 0 : Number(v)])
    );
    onSubmit({ ...meta, statistics: cleanStats });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="opponent">Opponent</label>
          <input id="opponent" required className="input-field" value={meta.opponent}
            onChange={(e) => setMeta({ ...meta, opponent: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="matchDate">Match date</label>
          <input id="matchDate" type="date" required className="input-field" value={meta.matchDate}
            onChange={(e) => setMeta({ ...meta, matchDate: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="competition">Competition</label>
          <input id="competition" className="input-field" placeholder="Conference League"
            value={meta.competition} onChange={(e) => setMeta({ ...meta, competition: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="result">Result</label>
          <input id="result" className="input-field" placeholder="W 3-1"
            value={meta.result} onChange={(e) => setMeta({ ...meta, result: e.target.value })} />
        </div>
      </div>

      <div>
        <p className="label">Statistics</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {NUMERIC_FIELDS.map((f) => (
            <div key={f.key}>
              <label className="mb-1 block text-xs text-ink-faint" htmlFor={f.key}>{f.label}</label>
              <input id={f.key} type="number" min="0" max={f.max} className="input-field"
                value={stats[f.key]} onChange={(e) => setStat(f.key, e.target.value)} />
            </div>
          ))}
          <div>
            <label className="mb-1 block text-xs text-ink-faint" htmlFor="matchRating">Match rating (0–10)</label>
            <input id="matchRating" type="number" min="0" max="10" step="0.1" className="input-field"
              value={stats.matchRating} onChange={(e) => setStat("matchRating", e.target.value)} />
          </div>
        </div>
      </div>

      <button type="submit" className="btn-primary w-full" disabled={submitting}>
        {submitting ? <Spinner /> : "Log match"}
      </button>
    </form>
  );
}
