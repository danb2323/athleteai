import { useState, useRef, useEffect } from "react";
import { aiApi } from "../api/aiApi";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";
import Spinner from "../components/common/Spinner";
import ChatMessage from "../components/ai/ChatMessage";

// Predefined intents map to the backend's prompt templates so a tap gives
// the user a focused, stats-grounded answer without typing.
const QUICK_PROMPTS = [
  { intent: "PERFORMANCE_ANALYSIS", label: "Analyze my performance", text: "Analyze my recent performance and tell me where I'm trending up or down." },
  { intent: "TRAINING_PLAN", label: "Build a training plan", text: "Build me a 2-week training plan based on my stats." },
  { intent: "ENDURANCE", label: "Improve endurance", text: "How can I improve my endurance for full matches?" },
  { intent: "PASSING", label: "Improve passing", text: "How do I improve my passing accuracy?" },
  { intent: "SHOOTING", label: "Improve shooting", text: "Help me improve my shooting and finishing." },
  { intent: "FITNESS", label: "Improve fitness", text: "Give me a fitness routine that fits a student schedule." },
];

export default function AICoachPage() {
  const toast = useToast();
  const conversations = useApi(() => aiApi.listConversations(), []);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [intent, setIntent] = useState("GENERAL");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const loadConversation = async (id) => {
    setActiveId(id);
    try {
      const res = await aiApi.getConversation(id);
      setMessages(res.data.data.conversation.messages);
    } catch {
      toast.error("Could not load that conversation");
    }
  };

  const startNew = () => {
    setActiveId(null);
    setMessages([]);
    setIntent("GENERAL");
  };

  const send = async (text, msgIntent = intent) => {
    const content = text ?? input;
    if (!content.trim() || sending) return;

    setMessages((m) => [...m, { role: "user", content }]);
    setInput("");
    setSending(true);

    try {
      const res = await aiApi.send({
        conversationId: activeId || undefined,
        intent: msgIntent,
        message: content,
      });
      const { conversationId, message } = res.data.data;
      setActiveId(conversationId);
      setMessages((m) => [...m, message]);
      if (!activeId) conversations.refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Coach AI is unavailable right now");
      setMessages((m) => m.slice(0, -1)); // roll back the optimistic user message
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-7rem)] max-w-6xl gap-4">
      {/* Conversation sidebar */}
      <aside className="hidden w-60 flex-shrink-0 flex-col rounded-xl border border-base-border bg-base-surface p-3 md:flex">
        <button onClick={startNew} className="btn-primary mb-3 text-sm">+ New chat</button>
        <div className="flex-1 space-y-1 overflow-y-auto">
          {conversations.data?.conversations?.map((c) => (
            <button
              key={c.id}
              onClick={() => loadConversation(c.id)}
              className={`w-full truncate rounded-md px-3 py-2 text-left text-sm transition-colors ${
                activeId === c.id ? "bg-accent-lime/10 text-accent-lime" : "text-ink-muted hover:bg-base-raised"
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>
      </aside>

      {/* Chat panel */}
      <div className="flex flex-1 flex-col rounded-xl border border-base-border bg-base-surface">
        <div className="border-b border-base-border px-5 py-4">
          <p className="font-mono text-xs uppercase tracking-widest text-accent-lime">Coach AI</p>
          <h1 className="font-display text-2xl text-ink">Your stats-aware assistant</h1>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div>
              <p className="mb-4 text-sm text-ink-muted">Pick a starting point or ask anything:</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p.intent}
                    onClick={() => { setIntent(p.intent); send(p.text, p.intent); }}
                    className="rounded-lg border border-base-border bg-base-raised px-4 py-3 text-left text-sm text-ink transition-colors hover:border-accent-lime/40"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => <ChatMessage key={i} role={m.role} content={m.content} />)
          )}
          {sending && (
            <div className="flex items-center gap-2 text-sm text-ink-muted">
              <Spinner size={16} /> Coach AI is thinking…
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); send(); }}
          className="flex items-center gap-2 border-t border-base-border p-3"
        >
          <input
            className="input-field flex-1"
            placeholder="Ask your coach anything…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending}
          />
          <button type="submit" className="btn-primary" disabled={sending || !input.trim()}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
