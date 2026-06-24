import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supportApi } from "../api/supportApi";
import { useApi } from "../hooks/useApi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Badge from "../components/common/Badge";
import Spinner from "../components/common/Spinner";

// Threaded ticket view. Admins get status controls; the owner and admins
// can both post replies. Closed tickets lock the reply box.
export default function TicketDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const ticket = useApi(() => supportApi.getTicket(id), [id]);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);

  const isAdmin = user?.role === "ADMIN";
  const t = ticket.data?.ticket;
  const isClosed = t?.status === "CLOSED";

  const sendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    try {
      await supportApi.reply(id, reply);
      setReply("");
      ticket.refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send reply");
    } finally {
      setSending(false);
    }
  };

  const changeStatus = async (status) => {
    try {
      if (status === "CLOSED") await supportApi.closeTicket(id);
      else await supportApi.updateTicket(id, { status });
      toast.success("Ticket updated");
      ticket.refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update ticket");
    }
  };

  if (ticket.loading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>;
  if (!t) return <p className="text-ink-muted">Ticket not found.</p>;

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/support" className="text-sm text-ink-muted hover:text-accent-lime">← Back to tickets</Link>

      <div className="mt-3 mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl text-ink">{t.subject}</h1>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant={t.status}>{t.status.replace("_", " ")}</Badge>
            <Badge variant={t.priority}>{t.priority}</Badge>
            <span className="text-xs text-ink-faint">{t.category}</span>
          </div>
        </div>

        {isAdmin && (
          <div className="flex gap-2">
            {t.status !== "IN_PROGRESS" && !isClosed && (
              <button onClick={() => changeStatus("IN_PROGRESS")} className="btn-secondary text-sm">Mark in progress</button>
            )}
            {t.status !== "RESOLVED" && !isClosed && (
              <button onClick={() => changeStatus("RESOLVED")} className="btn-secondary text-sm">Resolve</button>
            )}
            {!isClosed && (
              <button onClick={() => changeStatus("CLOSED")} className="btn-secondary text-sm">Close</button>
            )}
          </div>
        )}
      </div>

      <div className="space-y-3">
        {t.messages.map((m) => {
          const fromStaff = m.senderType === "ADMIN";
          const name = m.sender?.profile
            ? `${m.sender.profile.firstName} ${m.sender.profile.lastName}`
            : fromStaff ? "Support" : "You";
          return (
            <div key={m.id} className={`card ${fromStaff ? "border-accent-lime/20" : ""}`}>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">
                  {name}
                  {fromStaff && <span className="ml-2 text-xs font-normal text-accent-lime">Support</span>}
                </span>
                <span className="text-xs text-ink-faint">{new Date(m.createdAt).toLocaleString()}</span>
              </div>
              <p className="whitespace-pre-wrap text-sm text-ink-muted">{m.body}</p>
            </div>
          );
        })}
      </div>

      {isClosed ? (
        <p className="mt-6 rounded-md border border-base-border bg-base-raised px-4 py-3 text-sm text-ink-muted">
          This ticket is closed. Open a new ticket if you still need help.
        </p>
      ) : (
        <form onSubmit={sendReply} className="mt-6 space-y-3">
          <textarea
            rows={3}
            className="input-field"
            placeholder="Write a reply…"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
          />
          <div className="flex justify-end">
            <button type="submit" className="btn-primary" disabled={sending || !reply.trim()}>
              {sending ? <Spinner /> : "Send reply"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
