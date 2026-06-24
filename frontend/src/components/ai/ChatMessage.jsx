// Renders one chat turn. Assistant messages get the lime avatar + a subtle
// surface bubble; user messages are right-aligned and quieter.
export default function ChatMessage({ role, content }) {
  const isUser = role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
          isUser ? "bg-base-raised text-ink-muted" : "bg-accent-lime/15 text-accent-lime"
        }`}
      >
        {isUser ? "You" : "✦"}
      </div>
      <div
        className={`max-w-[80%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm leading-relaxed ${
          isUser ? "bg-base-raised text-ink" : "border border-base-border bg-base-surface text-ink"
        }`}
      >
        {content}
      </div>
    </div>
  );
}
