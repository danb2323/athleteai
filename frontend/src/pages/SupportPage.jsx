import { useState } from "react";
import { Link } from "react-router-dom";
import { supportApi } from "../api/supportApi";
import { useApi } from "../hooks/useApi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Badge from "../components/common/Badge";
import Modal from "../components/common/Modal";
import Spinner from "../components/common/Spinner";
import EmptyState from "../components/common/EmptyState";

export default function SupportPage() {
  const { user } = useAuth();
  const toast = useToast();
  const tickets = useApi(() => supportApi.listTickets(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ subject: "", category: "GENERAL", priority: "MEDIUM", message: "" });

  const isAdmin = user?.role === "ADMIN";

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await supportApi.createTicket(form);
      toast.success("Ticket created");
      setModalOpen(false);
      setForm({ subject: "", category: "GENERAL", priority: "MEDIUM", message: "" });
      tickets.refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not create ticket");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent-lime">Support</p>
          <h1 className="mt-1 font-display text-5xl text-ink">
            {isAdmin ? "Support queue" : "Help center"}
          </h1>
        </div>
        {!isAdmin && <button onClick={() => setModalOpen(true)} className="btn-primary">+ New ticket</button>}
      </div>

      {tickets.loading ? (
        <div className="flex justify-center py-20"><Spinner size={32} /></div>
      ) : !tickets.data?.tickets?.length ? (
        <EmptyState
          title="No tickets"
          message={isAdmin ? "The queue is clear. New tickets will appear here." : "Need a hand? Open a ticket and the team will get back to you."}
          action={!isAdmin && <button onClick={() => setModalOpen(true)} className="btn-primary">Open a ticket</button>}
        />
      ) : (
        <div className="space-y-2">
          {tickets.data.tickets.map((t) => (
            <Link
              key={t.id}
              to={`/support/${t.id}`}
              className="flex items-center justify-between rounded-xl border border-base-border bg-base-surface px-5 py-4 transition-colors hover:border-accent-lime/30"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{t.subject}</p>
                <p className="text-xs text-ink-faint">
                  {isAdmin && t.owner ? `${t.owner.email} · ` : ""}
                  {t._count?.messages ?? 0} messages · updated {new Date(t.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex flex-shrink-0 items-center gap-2">
                <Badge variant={t.priority}>{t.priority}</Badge>
                <Badge variant={t.status}>{t.status.replace("_", " ")}</Badge>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New support ticket">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label" htmlFor="subject">Subject</label>
            <input id="subject" required className="input-field" value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="category">Category</label>
              <select id="category" className="input-field" value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="GENERAL">General</option>
                <option value="TECHNICAL">Technical</option>
                <option value="ACCOUNT">Account</option>
                <option value="BILLING">Billing</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="priority">Priority</label>
              <select id="priority" className="input-field" value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="message">How can we help?</label>
            <textarea id="message" required rows={4} className="input-field" value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? <Spinner /> : "Submit ticket"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
