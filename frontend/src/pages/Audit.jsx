import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import AppShell from "../components/AppShell.jsx";
import EmptyState, { ErrorState, TableSkeleton } from "../components/EmptyState.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { listAudit, createAudit, exportAudit, listContracts } from "../services/api";
import { lbs, pct, dateShort } from "../lib/format";

function defaultQuarter() {
  const d = new Date();
  const q = Math.floor(d.getMonth() / 3) + 1;
  return `${d.getFullYear()}-Q${q}`;
}

export default function Audit() {
  const toast = useToast();
  const [state, setState] = useState({ loading: true, error: "", reports: [] });
  const [contracts, setContracts] = useState([]);
  const [form, setForm] = useState({ quarter: defaultQuarter(), contractId: "" });
  const [creating, setCreating] = useState(false);
  const [exportingId, setExportingId] = useState(null);

  function load() {
    setState((s) => ({ ...s, loading: true, error: "" }));
    listAudit()
      .then((d) => setState({ loading: false, error: "", reports: d.reports }))
      .catch((e) => setState((s) => ({ ...s, loading: false, error: e.message })));
  }

  useEffect(() => {
    load();
    listContracts().then((d) => setContracts(d.contracts)).catch(() => {});
  }, []);

  async function onCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      await createAudit({ quarter: form.quarter, contractId: form.contractId || undefined });
      toast.success("Quarterly audit closed.");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function onExport(r) {
    setExportingId(r.id);
    try {
      await exportAudit(r.id, r.quarter);
      toast.success("Audit CSV exported.");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExportingId(null);
    }
  }

  const { loading, error, reports } = state;
  // Sorted ascending for period-over-period delta.
  const ordered = [...reports].sort((a, b) => a.quarter.localeCompare(b.quarter));

  return (
    <AppShell title="Quarterly audit reports">
      <form onSubmit={onCreate} className="card mb-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="aq" className="block text-sm font-medium" style={{ color: "var(--text-1)" }}>Quarter</label>
          <input id="aq" value={form.quarter} onChange={(e) => setForm((f) => ({ ...f, quarter: e.target.value }))}
            placeholder="2025-Q1" className="input mt-1.5 w-full sm:max-w-[160px]" />
          <p className="mono mt-1.5 text-xs" style={{ color: "var(--text-2)" }}>Format 2025-Q1. Aggregates drawn volume into certified PCR.</p>
        </div>
        <div className="flex-1">
          <label htmlFor="ac" className="block text-sm font-medium" style={{ color: "var(--text-1)" }}>Contract <span style={{ color: "var(--text-2)" }}>(optional)</span></label>
          <select id="ac" value={form.contractId} onChange={(e) => setForm((f) => ({ ...f, contractId: e.target.value }))} className="input mt-1.5 w-full">
            <option value="">All contracts</option>
            {contracts.map((c) => <option key={c.id} value={c.id}>{c.grade?.code} · {c.tier?.name}</option>)}
          </select>
        </div>
        <button type="submit" disabled={creating} className="btn-primary inline-flex justify-center text-sm disabled:opacity-60">
          {creating ? <Icon icon="lucide:loader-2" className="h-4 w-4 animate-spin" /> : "Close quarter"}
        </button>
      </form>

      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : reports.length === 0 ? (
        <EmptyState
          icon="lucide:clipboard-check"
          title="No quarter closed yet"
          hint="Close a quarter to aggregate your recycled-content figures into a retailer-ready audit summary, then export the reporting CSV."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr className="text-left" style={{ color: "var(--text-2)" }}>
                  <th className="px-5 py-3 font-medium">Quarter</th>
                  <th className="px-5 py-3 font-medium">Recycled content</th>
                  <th className="px-5 py-3 font-medium">Volume</th>
                  <th className="px-5 py-3 font-medium">Certified PCR</th>
                  <th className="px-5 py-3 font-medium">Δ vs prior</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {ordered.map((r, i) => {
                  const prior = ordered[i - 1];
                  const delta = prior ? r.volumeLb - prior.volumeLb : null;
                  return (
                    <tr key={r.id} className="border-t transition-colors hover:bg-[color:var(--surface-2)]" style={{ borderColor: "var(--hairline)" }}>
                      <td className="mono px-5 py-3 tabular-nums" style={{ color: "var(--text-1)" }}>{r.quarter}</td>
                      <td className="mono px-5 py-3 tabular-nums" style={{ color: "var(--text-1)" }}>{pct(r.recycledContentPct)}</td>
                      <td className="mono px-5 py-3 tabular-nums" style={{ color: "var(--text-1)" }}>{lbs(r.volumeLb)}</td>
                      <td className="mono px-5 py-3 tabular-nums" style={{ color: "var(--text-1)" }}>{lbs(r.certifiedLb)}</td>
                      <td className="mono px-5 py-3 tabular-nums">
                        {delta === null ? (
                          <span style={{ color: "var(--text-2)" }}>—</span>
                        ) : (
                          <span style={{ color: delta >= 0 ? "var(--success, #166534)" : "var(--error, #b91c1c)" }}>
                            {delta >= 0 ? "+" : ""}{lbs(delta)}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3"><StatusPill status={r.status} /></td>
                      <td className="px-5 py-3 text-right">
                        <button onClick={() => onExport(r)} disabled={exportingId === r.id} className="btn-secondary inline-flex items-center gap-1.5 text-xs disabled:opacity-60">
                          {exportingId === r.id ? <Icon icon="lucide:loader-2" className="h-3.5 w-3.5 animate-spin" /> : <Icon icon="lucide:download" className="h-3.5 w-3.5" />}
                          CSV
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function StatusPill({ status }) {
  const map = {
    closed: { c: "var(--brand)", t: "Closed" },
    exported: { c: "var(--success, #166534)", t: "Exported" },
    open: { c: "var(--warning, #a16207)", t: "Open" },
  };
  const s = map[status] || { c: "var(--text-2)", t: status };
  return (
    <span className="mono inline-flex items-center gap-1.5 text-xs" style={{ color: s.c }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.c }} />
      {s.t}
    </span>
  );
}