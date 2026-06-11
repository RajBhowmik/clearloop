import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "../context/AuthContext.jsx";

const NAV = [
  { to: "/dashboard", label: "Contract overview", icon: "lucide:layout-dashboard" },
  { to: "/calculator", label: "Cost-delta calculator", icon: "lucide:calculator" },
  { to: "/contracts", label: "Supply contracts", icon: "lucide:file-signature" },
  { to: "/compliance", label: "Compliance documents", icon: "lucide:shield-check" },
  { to: "/audit", label: "Quarterly audits", icon: "lucide:clipboard-check" },
];

export default function AppShell({ title, action, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function onLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="min-h-[100dvh]" style={{ background: "var(--surface-2)" }}>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform border-r transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ background: "var(--surface)", borderColor: "var(--hairline)" }}
      >
        <div className="flex h-full flex-col">
          <Link to="/" className="flex items-center gap-2 px-5 py-5">
            <span className="grid h-7 w-7 place-items-center rounded-[var(--radius)]" style={{ background: "var(--brand)", color: "white" }}>
              <Icon icon="lucide:recycle" className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>ClearLoop</span>
          </Link>

          <nav className="flex-1 space-y-1 px-3 py-2">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-[var(--radius)] px-3 py-2.5 text-sm transition-colors ${
                    isActive ? "font-medium" : ""
                  }`
                }
                style={({ isActive }) => ({
                  background: isActive ? "var(--brand-tint, rgba(29,78,216,0.1))" : "transparent",
                  color: isActive ? "var(--brand)" : "var(--text-2)",
                })}
              >
                <Icon icon={item.icon} className="h-[18px] w-[18px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="border-t p-3" style={{ borderColor: "var(--hairline)" }}>
            <div className="flex items-center gap-3 rounded-[var(--radius)] px-3 py-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold" style={{ background: "var(--surface-2)", color: "var(--text-1)" }}>
                {(user?.name || "?").slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium" style={{ color: "var(--text-1)" }}>{user?.name}</div>
                <div className="truncate text-xs" style={{ color: "var(--text-2)" }}>{user?.company}</div>
              </div>
              <button onClick={onLogout} aria-label="Sign out" className="shrink-0 opacity-60 hover:opacity-100">
                <Icon icon="lucide:log-out" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />}

      {/* Content */}
      <div className="lg:pl-64">
        <header className="glass-nav sticky top-0 z-30 flex items-center gap-3 px-4 py-3 md:px-8">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Icon icon="lucide:menu" className="h-5 w-5" style={{ color: "var(--text-1)" }} />
          </button>
          <h1 className="text-lg font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>{title}</h1>
          <div className="ml-auto">{action}</div>
        </header>

        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}