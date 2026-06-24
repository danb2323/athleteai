const STYLES = {
  OPEN: "bg-accent-lime/15 text-accent-lime",
  IN_PROGRESS: "bg-amber-400/15 text-amber-300",
  RESOLVED: "bg-accent-turf/15 text-accent-turf",
  CLOSED: "bg-base-raised text-ink-muted",
  LOW: "bg-base-raised text-ink-muted",
  MEDIUM: "bg-sky-400/15 text-sky-300",
  HIGH: "bg-orange-400/15 text-orange-300",
  URGENT: "bg-accent-warn/15 text-accent-warn",
  ATHLETE: "bg-accent-turf/15 text-accent-turf",
  COACH: "bg-sky-400/15 text-sky-300",
  ADMIN: "bg-accent-lime/15 text-accent-lime",
  improving: "bg-accent-turf/15 text-accent-turf",
  declining: "bg-accent-warn/15 text-accent-warn",
  stable: "bg-base-raised text-ink-muted",
};

export default function Badge({ children, variant }) {
  const cls = STYLES[variant] || "bg-base-raised text-ink-muted";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {children}
    </span>
  );
}
