// Compact KPI tile used across the dashboard. `trend` optionally renders a
// small up/down delta next to the value.
export default function StatCard({ label, value, sublabel, accent = false }) {
  return (
    <div className={`card ${accent ? "shadow-glow border-accent-lime/30" : ""}`}>
      <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">{label}</p>
      <p className="mt-1.5 font-display text-4xl text-ink leading-none">{value}</p>
      {sublabel && <p className="mt-1 text-xs text-ink-faint">{sublabel}</p>}
    </div>
  );
}
