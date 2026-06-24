import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/common/Logo";
import Badge from "../components/common/Badge";

// Navigation is role-aware: the Admin link only renders for admins; coaches
// and athletes share the analytics/AI/support items.
const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: "▣" },
  { to: "/analytics", label: "Analytics", icon: "◔" },
  { to: "/ai-coach", label: "AI Coach", icon: "✦" },
  { to: "/support", label: "Support", icon: "✉" },
  { to: "/profile", label: "Profile", icon: "◉" },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const fullName = user?.profile
    ? `${user.profile.firstName} ${user.profile.lastName}`
    : user?.email;

  const navItems = [...NAV, ...(user?.role === "ADMIN" ? [{ to: "/admin", label: "Admin", icon: "⚙" }] : [])];

  const NavLinks = () => (
    <nav className="flex flex-col gap-1">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-accent-lime/10 text-accent-lime"
                : "text-ink-muted hover:bg-base-raised hover:text-ink"
            }`
          }
        >
          <span className="w-4 text-center text-base">{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-base">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-shrink-0 flex-col border-r border-base-border bg-base-surface p-4 md:flex">
        <div className="px-2 py-3">
          <Logo to="/dashboard" />
        </div>
        <div className="mt-6 flex-1">
          <NavLinks />
        </div>
        <div className="border-t border-base-border pt-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-lime/15 font-semibold text-accent-lime">
              {fullName?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{fullName}</p>
              <Badge variant={user?.role}>{user?.role}</Badge>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-secondary w-full text-sm">
            Log out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-base-border bg-base-surface px-4 py-3 md:hidden">
          <Logo to="/dashboard" />
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-md border border-base-border p-2 text-ink"
            aria-label="Toggle menu"
          >
            ☰
          </button>
        </header>

        {mobileOpen && (
          <div className="border-b border-base-border bg-base-surface p-4 md:hidden">
            <NavLinks />
            <button onClick={handleLogout} className="btn-secondary mt-4 w-full text-sm">
              Log out
            </button>
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
