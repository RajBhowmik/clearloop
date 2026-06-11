import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import AppShell from "../components/AppShell.jsx";
import EmptyState, { ErrorState, TableSkeleton } from "../components/EmptyState.jsx";
import { listContracts, listCompliance, listAudit } from "../services/api";
import { money, lbs, dateShort, pct } from "../lib/format";

export default function Dashboard() {
  const [state, setState] = useState({ loading: true, error: "", contracts: [], docs: [], audits: [] });

  function load() {
    setState((s) => ({ ...s, loading: true, error: "" }));
    Promise.all([listContracts(), listCompliance(), listAudit()])
      .then(([c, d, a]) =>
        setState({ loading: false, error: "", contracts: c.contracts, docs: d.docs, audits: a.reports })
      )
      .catch((e) => setState((s) => ({ ...s, loading: false, error: e.message })));
  }

  useEffect(() => {
    load();
  }, []);

  const { loading, error, contracts, docs, audits } = state;
  const active = contracts.find((c) => c.status === "active") || contracts[0];

  return (
    <AppShell title="Contract overview" action={<Link to="/contracts" className="btn-primary text-sm">Build a contract</Link>}>
      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => <div key={i} className="shimmer rounded-[var(--radius)]" style={{ height: 110 }} />)}
          </div>
          <TableSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !active ? (
        <EmptyState
          icon="lucide:file-plus-2"
          title="No contract yet"
          hint="Build your first fixed-price tranche to see your committed volume, price lock and audit schedule here."
          action={<Link to="/contracts" className="btn-primary text-sm">Build a contract</Link>}
        />
      ) : (
        <div className="space-y-6">
          {/* KPI row */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi label="Resin grade" value={active.grade?.code || "—"} sub={active.grade?.name} />
            <Kpi label="Tranche" value={active.tier?.name || "—"} sub={`${lbs(active.annualVolumeLb)} / yr`} />
            <Kpi label="Locked price" value={`${money(active.lockedPricePerLb)}`} sub="per lb · fixed" mono />
            <Kpi label="Term remaining" value={`${termRemaining(active)} mo`} sub={`Started ${dateShort(active.startDate)}`} />
          </div>

          {/* Volume gauge */}
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>Volume drawn vs committed</h2>
              <span className="mono text-xs" style={{ color: "var(--text-2)" }}>
                {lbs(active.volumeDrawnLb)} / {lbs(active.annualVolumeLb)}
              </span>
            </div>
            <Gauge drawn={active.volumeDrawnLb} committed={active.annualVolumeLb} />
            <div className="mt-4 flex items-center gap-2 text-sm" style={{ color: "var(--text-2)" }}>
              <Icon icon="lucide:calendar-clock" className="h-4 w-4" style={{ color: "var(--brand)" }} />
              Next audit: {nextAudit(audits)}
            </div>
          </div>

          {/* Recent document activity */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--hairline)" }}>
              <h2 className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>Recent document activity</h2>
              <Link to="/compliance" className="text-xs font-medium" style={{ color: "var(--brand)" }}>View all</Link>
            </div>
            {docs.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm" style={{ color: "var(--text-2)" }}>
                No documents generated yet. Create one in compliance documents.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-sm">
                  <thead>
                    <tr className="text-left" style={{ color: "var(--text-2)" }}>
                      <th className="px-5 py-2.5 font-medium">Document</th>
                      <th className="px-5 py-2.5 font-medium">Retailer</th>
                      <th className="px-5 py-2.5 font-medium">Status</th>
                      <th className="px-5 py-2.5 font-medium">Issued</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs.slice(0, 6).map((d) => (
                      <tr key={d.id} className="border-t transition-colors hover:bg-[color:var(--surface-2)]" style={{ borderColor: "var(--hairline)" }}>
                        <td className="max-w-[220px] truncate px-5 py-3" style={{ color: "var(--text-1)" }}>{d.title}</td>
                        <td className="px-5 py-3 capitalize" style={{ color: "var(--text-2)" }}>{d.retailer}</td>
                        <td className="px-5 py-3"><StatusPill status={d.status} /></td>
                        <td className="mono px-5 py-3 tabular-nums" style={{ color: "var(--text-2)" }}>{dateShort(d.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}

function termRemaining(c) {
  const start = new Date(c.startDate);
  const end = new Date(start);
  end.setMonth(end.getMonth() + (c.termMonths || 12));
  const months = Math.max(0, Math.round((end - Date.now()) / (1000 * 60 * 60 * 24 * 30)));
  return months;
}

function nextAudit(audits) {
  const q = Math.floor(new Date().getMonth() / 3) + 1;
  const next = q < 4 ? `Q${q + 1}` : "Q1 next year";
  return audits.length ? `${next} aggregation` : `${next} (first audit)`;
}

function Kpi({ label, value, sub, mono }) {
  return (
    <div className="card p-5">
      <div className="mono text-[11px] uppercase tracking-[0.14em]" style={{ color: "var(--text-2)" }}>{label}</div>
      <div className={`mt-2 text-2xl font-semibold tracking-tight ${mono ? "mono tabular-nums" : ""}`} style={{ color: "var(--text-1)" }}>{value}</div>
      {sub && <div className="mt-1 truncate text-xs" style={{ color: "var(--text-2)" }}>{sub}</div>}
    </div>
  );
}

function Gauge({ drawn, committed }) {
  const ratio = committed > 0 ? Math.min(1, drawn / committed) : 0;
  return (
    <div className="mt-4">
      <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ background: "var(--surface-2)" }}>
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${ratio * 100}%`, background: "var(--brand)" }} />
      </div>
      <div className="mono mt-2 text-xs tabular-nums" style={{ color: "var(--text-2)" }}>{pct(ratio * 100)} drawn</div>
    </div>
  );
}

function StatusPill({ status }) {
  const map = {
    certified: { c: "var(--success, #166534)", t: "Certified" },
    active: { c: "var(--success, #166534)", t: "Active" },
    draft: { c: "var(--warning, #a16207)", t: "Draft" },
    expired: { c: "var(--error, #b91c1c)", t: "Expired" },
  };
  const s = map[status] || { c: "var(--text-2)", t: status };
  return (
    <span className="mono inline-flex items-center gap-1.5 text-xs capitalize" style={{ color: s.c }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.c }} />
      {s.t}
    </span>
  );
}