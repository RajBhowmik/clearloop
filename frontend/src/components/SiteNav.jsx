import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Icon } from "@iconify/react";

export default function SiteNav() {
  const { user } = useAuth();
  return (
    <header className="glass-nav sticky top-0 z-40 w-full">
      <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-3 md:px-8">
        <Link to="/" className="flex items-center gap-2" aria-label="ClearLoop home">
          <span
            className="grid h-7 w-7 place-items-center rounded-[var(--radius)]"
            style={{ background: "var(--brand)", color: "white" }}
          >
            <Icon icon="lucide:recycle" className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
            ClearLoop
          </span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          <a href="#ledger" className="text-sm hover:opacity-70" style={{ color: "var(--text-2)" }}>Cost delta</a>
          <a href="#features" className="text-sm hover:opacity-70" style={{ color: "var(--text-2)" }}>How it works</a>
          <a href="#pricing" className="text-sm hover:opacity-70" style={{ color: "var(--text-2)" }}>Tranches</a>
          <a href="#faq" className="text-sm hover:opacity-70" style={{ color: "var(--text-2)" }}>Questions</a>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <Link to="/dashboard" className="btn-primary text-sm">Open dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn-secondary hidden text-sm sm:inline-flex">Sign in</Link>
              <Link to="/register" className="btn-primary text-sm">Run the cost delta</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}