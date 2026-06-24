// Empty screens are an invitation to act, not a dead end — always pairs the
// explanation with a clear next action when one is provided.
export default function EmptyState({ title, message, action }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 py-12 text-center">
      <h3 className="font-display text-2xl text-ink">{title}</h3>
      <p className="max-w-sm text-sm text-ink-muted">{message}</p>
      {action}
    </div>
  );
}
