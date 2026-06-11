import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import AppShell from "../components/AppShell.jsx";
import EmptyState, { ErrorState } from "../components/EmptyState.jsx";
import { useToast } from "../context/ToastContext.jsx";
import {
  listCompliance,
  createCompliance,
  deleteCompliance,
  exportCompliance,
  listContracts,
} from "../services/api";
import { dateShort } from "../lib/format";

const RETAILERS = [
  { id: "walmart", label: "Walmart", icon: "lucide:store" },
  { id: "target", label: "Target", icon: "lucide:target" },
  { id: "costco", label: "Costco", icon: "lucide:building-2" },
];

export default function Compliance() {
  const toast = useToast();
  const [state, setState] = useState({ loading: true, error: "", docs: [] });
  const [contracts, setContracts] = useState([]);
  const [form, setForm] = useState({ retailer: "walmart", title: "", contractId: "" });
  const [creating, setCreating] = useState(false);
  const [exportingId, setExportingId] = useState(null);

  function load() {
    setState((s) => ({ ...s, loading: true, error: "" }));
    listCompliance()
      .then((d) => setState({ loading: false, error: "", docs: d.docs }))
      .catch((e) => setState((s) => ({ ...s, loading: false, error: e.message })));
  }

  useEffect(() => {
    load();
    listContracts().then((d) => setContracts(d.contracts)).catch(() => {});
  }, []);

  async function onCreate(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Give the document a title.");
      return;
    }
    setCreating(true);
    try {
      await createCompliance({ retailer: form.retailer, title: form.title.trim(), contractId: form.contractId || undefined });
      toast.success("Compliance packet generated.");
      setForm({ retailer: "walmart", title: "", contractId: "" });
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function onExport(id) {
    setExportingId(id);
    try {
      await exportCompliance(id);
      toast.success("Document exported.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExportingId(null);
    }
  }

  async function onDelete(id) {
    try {
      await deleteCompliance(id);
      setState((s) => ({ ...s, docs: s.docs.filter((d) => d.id !== id) }));
      toast.success("Document deleted.");
    } catch (err) {
      toast.error(err.message);
    }
  }

  const { loading, error, docs } = state;

  return (
    <AppShell title="Compliance documents">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        {/* Generate */}
        <form onSubmit={onCreate} className="card h-fit p-6">
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>Generate a packet</h2>

          <label className="mt-5 block text-sm font-medium" style={{ color: "var(--text-1)" }}>Retailer</label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {RETAILERS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setForm((f) => ({ ...f, retailer: r.id }))}
                className="flex flex-col items-center gap-1.5 rounded-[var(--radius)] border px-2 py-3 text-xs transition-colors"
                style={{
                  borderColor: form.retailer === r.id ? "var(--brand)" : "var(--hairline)",
                  background: form.retailer === r.id ? "var(--brand-tint, rgba(29,78,216,0.08))" : "transparent",
                  color: form.retailer === r.id ? "var(--brand)" : "var(--text-2)",
                }}
              >
                <Icon icon={r.icon} className="h-4 w-4" />
                {r.label}
              </button>
            ))}
          </div>

          <label htmlFor="dt" className="mt-5 block text-sm font-medium" style={{ color: "var(--text-1)" }}>Document title</label>
          <input id="dt" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="e.g. 2025 PCR content declaration" className="input mt-1.5 w-full" />

          <label htmlFor="dc" className="mt-5 block text-sm font-medium" style={{ color: "var(--text-1)" }}>Link a contract <span style={{ color: "var(--text-2)" }}>(optional)</span></label>
          <select id="dc" value={form.contractId} onChange={(e) => setForm((f) => ({ ...f, contractId: e.target.value }))} className="input mt-1.5 w-full">
            <option value="">None</option>
            {contracts.map((c) => <option key={c.id} value={c.id}>{c.grade?.code} · {c.tier?.name}</option>)}
          </select>

          <button type="submit" disabled={creating} className="btn-primary mt-6 inline-flex w-full justify-center text-sm disabled:opacity-60">
            {creating ? <Icon icon="lucide:loader-2" className="h-4 w-4 animate-spin" /> : "Generate packet"}
          </button>
        </form>

        {/* Library */}
        <div>
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => <div key={i} className="shimmer rounded-[var(--radius)]" style={{ height: 150 }} />)}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : docs.length === 0 ? (
            <EmptyState
              icon="lucide:shield-check"
              title="No documents yet"
              hint="Generate a retailer-formatted compliance packet. Each one carries a monospace certification stamp ready for the supplier portal."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {docs.map((d) => (
                <article key={d.id} className="card flex flex-col p-5">
                  <div className="flex items-start justify-between">
                    <span className="mono inline-flex items-center gap-1.5 rounded-[var(--radius)] border px-2 py-1 text-[10px] uppercase tracking-[0.14em]"
                      style={{ borderColor: "var(--brand)", color: "var(--brand)" }}>
                      <Icon icon="lucide:badge-check" className="h-3 w-3" />
                      {d.status}
                    </span>
                    <span className="text-xs capitalize" style={{ color: "var(--text-2)" }}>{d.retailer}</span>
                  </div>
                  <h3 className="mt-4 text-base font-medium leading-snug" style={{ color: "var(--text-1)" }}>{d.title}</h3>
                  <div className="mono mt-2 text-xs" style={{ color: "var(--text-2)" }}>{d.certNumber}</div>
                  <div className="mono mt-1 text-xs" style={{ color: "var(--text-2)" }}>{dateShort(d.createdAt)}</div>
                  <div className="mt-auto flex items-center gap-2 border-t pt-4" style={{ borderColor: "var(--hairline)" }}>
                    <button onClick={() => onExport(d.id)} disabled={exportingId === d.id} className="btn-secondary inline-flex items-center gap-1.5 text-xs disabled:opacity-60">
                      {exportingId === d.id ? <Icon icon="lucide:loader-2" className="h-3.5 w-3.5 animate-spin" /> : <Icon icon="lucide:download" className="h-3.5 w-3.5" />}
                      Export PDF
                    </button>
                    <button onClick={() => onDelete(d.id)} className="ml-auto opacity-50 hover:opacity-100" aria-label="Delete document">
                      <Icon icon="lucide:trash-2" className="h-4 w-4" style={{ color: "var(--error, #b91c1c)" }} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}