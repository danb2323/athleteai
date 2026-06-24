import { useState } from "react";
import { adminApi } from "../api/adminApi";
import { userApi } from "../api/userApi";
import { useApi } from "../hooks/useApi";
import { useToast } from "../context/ToastContext";
import StatCard from "../components/common/StatCard";
import Badge from "../components/common/Badge";
import Spinner from "../components/common/Spinner";

const TABS = ["Overview", "Users", "Support"];

export default function AdminPage() {
  const [tab, setTab] = useState("Overview");

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-accent-lime">Admin</p>
        <h1 className="mt-1 font-display text-5xl text-ink">Platform control</h1>
      </div>

      <div className="mb-6 flex gap-1 border-b border-base-border">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === t ? "border-b-2 border-accent-lime text-accent-lime" : "text-ink-muted hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Overview" && <OverviewTab />}
      {tab === "Users" && <UsersTab />}
      {tab === "Support" && <SupportTab />}
    </div>
  );
}

function OverviewTab() {
  const overview = useApi(() => adminApi.overview(), []);
  if (overview.loading) return <div className="flex justify-center py-16"><Spinner size={28} /></div>;
  const d = overview.data;
  if (!d) return null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard accent label="Total users" value={d.users.total} sublabel={`+${d.users.newThisWeek} this week`} />
        <StatCard label="Athletes" value={d.users.athletes} />
        <StatCard label="Coaches" value={d.users.coaches} />
        <StatCard label="AI conversations" value={d.aiConversations} />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Matches logged" value={d.matchesLogged.total} sublabel={`${d.matchesLogged.thisWeek} this week`} />
        <StatCard label="Open tickets" value={d.support.open} sublabel={`${d.support.total} total`} />
      </div>
    </div>
  );
}

function UsersTab() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const users = useApi(() => userApi.list({ limit: 100 }), []);

  const updateRole = async (id, role) => {
    try {
      await adminApi.updateUserRole(id, role);
      toast.success("Role updated");
      users.refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const toggleActive = async (id, isActive) => {
    try {
      await adminApi.setUserActive(id, !isActive);
      toast.success(isActive ? "User disabled" : "User reactivated");
      users.refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const filtered = (users.data?.users || []).filter((u) => {
    const name = u.profile ? `${u.profile.firstName} ${u.profile.lastName}` : "";
    return (u.email + name).toLowerCase().includes(search.toLowerCase());
  });

  if (users.loading) return <div className="flex justify-center py-16"><Spinner size={28} /></div>;

  return (
    <div>
      <input
        className="input-field mb-4 max-w-xs"
        placeholder="Search users…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="overflow-x-auto rounded-xl border border-base-border">
        <table className="w-full text-sm">
          <thead className="bg-base-raised text-left text-xs uppercase text-ink-muted">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-t border-base-border">
                <td className="px-4 py-3">
                  <p className="text-ink">{u.profile ? `${u.profile.firstName} ${u.profile.lastName}` : "—"}</p>
                  <p className="text-xs text-ink-faint">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <select
                    className="rounded-md border border-base-border bg-base-raised px-2 py-1 text-xs text-ink"
                    value={u.role}
                    onChange={(e) => updateRole(u.id, e.target.value)}
                  >
                    <option value="ATHLETE">Athlete</option>
                    <option value="COACH">Coach</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={u.isActive ? "RESOLVED" : "URGENT"}>{u.isActive ? "Active" : "Disabled"}</Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => toggleActive(u.id, u.isActive)} className="text-xs text-ink-muted hover:text-accent-lime">
                    {u.isActive ? "Disable" : "Enable"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SupportTab() {
  const tickets = useApi(() => adminApi.allTickets(), []);
  if (tickets.loading) return <div className="flex justify-center py-16"><Spinner size={28} /></div>;

  return (
    <div className="space-y-2">
      {(tickets.data?.tickets || []).map((t) => (
        <a key={t.id} href={`/support/${t.id}`} className="flex items-center justify-between rounded-xl border border-base-border bg-base-surface px-5 py-4 hover:border-accent-lime/30">
          <div>
            <p className="font-medium text-ink">{t.subject}</p>
            <p className="text-xs text-ink-faint">{t.owner?.email}</p>
          </div>
          <div className="flex gap-2">
            <Badge variant={t.priority}>{t.priority}</Badge>
            <Badge variant={t.status}>{t.status.replace("_", " ")}</Badge>
          </div>
        </a>
      ))}
      {!tickets.data?.tickets?.length && <p className="text-ink-muted">No tickets in the system.</p>}
    </div>
  );
}
