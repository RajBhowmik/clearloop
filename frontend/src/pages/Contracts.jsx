import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import AppShell from "../components/AppShell.jsx";
import EmptyState, { ErrorState, TableSkeleton } from "../components/EmptyState.jsx";
import { useToast } from "../context/ToastContext.jsx";
import {
  listContracts,
  createContract,
  updateContract,
  deleteContract,
  exportContract,
  getGrades,
  getTiers,
} from "../services/api";
import { money, lbs, dateShort, shortLbs } from "../lib/format";

export default function Contracts() {
  const toast = useToast();
  const [state, setState] = useState({ loading: true, error: "", contracts: [] });
  const [grades, setGrades] = useState([]);
  const [tiers, setTiers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ annualVolumeLb: 200000, gradeId: "", termMonths: 12 });
  const [creating, setCreating] = useState(false);
  const [confirmId, setConfirmId] = useState(null);

  function load() {
    setState((s) => ({ ...s, loading: true, error: "" }));
    listContracts()
      .then((d) => setState({ loading: false, error: "", contracts: d.contracts }))
      .catch((e) => setState((s) => ({ ...s, loading: false, error: e.message })));
  }

  useEffect(() => {
    load();
    getGrades().then((d) => {
      setGrades(d.grades);
      setForm((f) => ({ ...f, gradeId: d.grades[0]?.id || "" }));
    }).catch(() => {});
    getTiers().then((d) => setTiers(d.tiers)).catch(() => {});
  }, []);

  const selectedTier = tiers.find((t) => form.annualVolumeLb >= t.minLb && form.annualVolumeLb <= t.maxLb) || tiers[tiers.length - 1];

  async function onCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      await createContract(form);
      toast.success("Contract drafted.");
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function onActivate(c) {
    try {
      await updateContract(c.id, { status: c.status === "active" ? "draft" : "active" });
      toast.success(c.status === "active" ? "Contract set to draft." : "Contract activated.");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function onDelete(id) {
    try {
      await deleteContract(id);
      setConfirmId(null);
      toast.success("Contract deleted.");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function onExport(id) {
    try {
      await exportContract(id);
      toast.success("Contract document downloaded.");
    } catch (err) {
      toast.error(err.message);
    }
  }

  const { loading, error, contracts } = state;

  return (
    <AppShell
      title="Supply contracts"
      action={<button className="btn-primary text-sm" onClick={() => setShowForm((v) => !v)}>{showForm ? "Close" : "Build a contract"}</button>}
    >
      {showForm && (
        <form onSubmit={onCreate} className="card mb-6 p-6">
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>New fixed-price tranche</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div>
              <label htmlFor="cv" className="block text-sm font-medium" style={{ color: "var(--text-1)" }}>Annual volume</label>
              <input id="cv" type="range" min={50000} max={500000} step={10000} value={form.annualVolumeLb}
                onChange={(e) => setForm((f) => ({ ...f, annualVolumeLb: Number(e.target.value) }))} className="mt-2 w-full accent-[var(--brand)]" />
              <div className="mono mt-1 text-sm tabular-nums" style={{ color: "var(--text-1)" }}>{lbs(form.annualVolumeLb)}</div>
            </div>
            <div>
              <label htmlFor="cg" className="block text-sm font-medium" style={{ color: "var(--text-1)" }}>Resin grade</label>
              <select id="cg" value={form.gradeId} onChange={(e) => setForm((f) => ({ ...f, gradeId: e.target.value }))} className="input mt-1.5 w-full">
                {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="ct" className="block text-sm font-medium" style={{ color: "var(--text-1)" }}>Term (months)</label>
              <input id="ct" type="number" min={12} max={36} step={12} value={form.termMonths}
                onChange={(e) => setForm((f) => ({ ...f, termMonths: Number(e.target.value) || 12 }))} className="input mt-1.5 w-full" />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t pt-5" style={{ borderColor: "var(--hairline)" }}>
            <span className="mono text-xs" style={{ color: "var(--text-2)" }}>
              MOQ band: {selectedTier ? `${selectedTier.name} · ${shortLbs(selectedTier.minLb)}–${shortLbs(selectedTier.maxLb)}` : "—"}
            </span>
            <button type="submit" disabled={creating} className="btn-primary ml-auto inline-flex justify-center text-sm disabled:opacity-60">
              {creating ? <Icon icon="lucide:loader-2" className="h-4 w-4 animate-spin" /> : "Draft contract"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : contracts.length === 0 ? (
        <EmptyState
          icon="lucide:file-signature"
          title="No contracts yet"
          hint="Draft your first fixed-price tranche. We assign the MOQ band and lock the price automatically."
          action={<button className="btn-primary text-sm" onClick={() => setShowForm(true)}>Build a contract</button>}
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left" style={{ color: "var(--text-2)" }}>
                  <th className="px-5 py-3 font-medium">Tranche</th>
                  <th className="px-5 py-3 font-medium">Grade</th>
                  <th className="px-5 py-3 font-medium">Volume</th>
                  <th className="px-5 py-3 font-medium">Locked price</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Started</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {contracts.map((c) => (
                  <tr key={c.id} className="border-t transition-colors hover:bg-[color:var(--surface-2)]" style={{ borderColor: "var(--hairline)" }}>
                    <td className="px-5 py-3" style={{ color: "var(--text-1)" }}>{c.tier?.name || "—"}</td>
                    <td className="mono px-5 py-3" style={{ color: "var(--text-2)" }}>{c.grade?.code}</td>
                    <td className="mono px-5 py-3 tabular-nums" style={{ color: "var(--text-1)" }}>{lbs(c.annualVolumeLb)}</td>
                    <td className="mono px-5 py-3 tabular-nums" style={{ color: "var(--text-1)" }}>{money(c.lockedPricePerLb)}</td>
                    <td className="px-5 py-3"><StatusPill status={c.status} /></td>
                    <td className="mono px-5 py-3 tabular-nums" style={{ color: "var(--text-2)" }}>{dateShort(c.startDate)}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => onActivate(c)} className="btn-secondary text-xs">
                          {c.status === "active" ? "Set draft" : "Activate"}
                        </button>
                        <button onClick={() => onExport(c.id)} className="btn-secondary text-xs" aria-label="Download contract PDF">
                          <Icon icon="lucide:download" className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setConfirmId(c.id)} className="opacity-50 hover:opacity-100" aria-label="Delete contract">
                          <Icon icon="lucide:trash-2" className="h-4 w-4" style={{ color: "var(--error, #b91c1c)" }} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {confirmId && (
        <ConfirmDialog
          title="Delete this contract?"
          body="This removes the draft and its locked price. This cannot be undone."
          onCancel={() => setConfirmId(null)}
          onConfirm={() => onDelete(confirmId)}
        />
      )}
    </AppShell>
  );
}

function StatusPill({ status }) {
  const map = {
    active: { c: "var(--success, #166534)", t: "Active" },
    draft: { c: "var(--warning, #a16207)", t: "Draft" },
    expired: { c: "var(--error, #b91c1c)", t: "Expired" },
  };
  const s = map[status] || { c: "var(--text-2)", t: status };
  return (
    <span className="mono inline-flex items-center gap-1.5 text-xs" style={{ color: s.c }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.c }} />
      {s.t}
    </span>
  );
}

function ConfirmDialog({ title, body, onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true">
      <div className="card max-w-sm p-6 shadow-xl">
        <h3 className="text-base font-semibold" style={{ color: "var(--text-1)" }}>{title}</h3>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{body}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="btn-secondary text-sm">Cancel</button>
          <button onClick={onConfirm} className="btn-primary text-sm" style={{ background: "var(--error, #b91c1c)" }}>Delete contract</button>
        </div>
      </div>
    </div>
  );
}