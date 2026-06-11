import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import AppShell from "../components/AppShell.jsx";
import EmptyState, { ErrorState } from "../components/EmptyState.jsx";
import StatCounter from "../components/StatCounter.jsx";
import { useToast } from "../context/ToastContext.jsx";
import {
  computeDelta,
  getGrades,
  listScenarios,
  saveScenario,
  deleteScenario,
  exportScenario,
} from "../services/api";
import { money, lbs, dateShort } from "../lib/format";

export default function Calculator() {
  const toast = useToast();
  const [grades, setGrades] = useState([]);
  const [form, setForm] = useState({ annualVolumeLb: 200000, skuCount: 8, virginSpotPerLb: "", gradeCode: "PCR-HDPE" });
  const [result, setResult] = useState(null);
  const [calcError, setCalcError] = useState("");
  const [busy, setBusy] = useState(false);
  const [scenarios, setScenarios] = useState([]);
  const [scenError, setScenError] = useState("");
  const [scenLoading, setScenLoading] = useState(true);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const debounce = useRef(null);

  useEffect(() => {
    getGrades().then((d) => setGrades(d.grades)).catch(() => {});
    loadScenarios();
  }, []);

  function loadScenarios() {
    setScenLoading(true);
    setScenError("");
    listScenarios()
      .then((d) => setScenarios(d.scenarios))
      .catch((e) => setScenError(e.message))
      .finally(() => setScenLoading(false));
  }

  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      setBusy(true);
      setCalcError("");
      computeDelta({
        annualVolumeLb: form.annualVolumeLb,
        skuCount: form.skuCount,
        virginSpotPerLb: form.virginSpotPerLb || undefined,
        gradeCode: form.gradeCode,
      })
        .then(setResult)
        .catch((e) => setCalcError(e.message))
        .finally(() => setBusy(false));
    }, 350);
    return () => debounce.current && clearTimeout(debounce.current);
  }, [form]);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  async function onSave(e) {
    e.preventDefault();
    if (!result) return;
    if (!name.trim()) {
      toast.error("Name your scenario first.");
      return;
    }
    setSaving(true);
    try {
      await saveScenario({
        name: name.trim(),
        annualVolumeLb: form.annualVolumeLb,
        skuCount: form.skuCount,
        virginSpotPerLb: result.inputs.virginSpotPerLb,
        gradeCode: result.grade.code,
        clearloopPerLb: result.clearloopPerLb,
        annualSavings: result.annualSavings,
        perSkuMarginImpact: result.perSkuMarginImpact,
      });
      toast.success("Scenario saved.");
      setName("");
      loadScenarios();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(id) {
    try {
      await deleteScenario(id);
      setScenarios((s) => s.filter((x) => x.id !== id));
      toast.success("Scenario deleted.");
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function onExport(id) {
    try {
      await exportScenario(id);
      toast.success("Business case downloaded.");
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <AppShell title="Cost-delta calculator">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        {/* Inputs */}
        <div className="card h-fit p-6">
          <div className="mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-2)" }}>Inputs</div>

          <label htmlFor="vol" className="mt-6 block text-sm font-medium" style={{ color: "var(--text-1)" }}>Annual volume</label>
          <input id="vol" type="range" min={50000} max={500000} step={10000} value={form.annualVolumeLb}
            onChange={(e) => set("annualVolumeLb")(Number(e.target.value))} className="mt-2 w-full accent-[var(--brand)]" />
          <div className="mono mt-1 text-base tabular-nums" style={{ color: "var(--text-1)" }}>{lbs(form.annualVolumeLb)}</div>

          <label htmlFor="sku" className="mt-5 block text-sm font-medium" style={{ color: "var(--text-1)" }}>SKU count</label>
          <input id="sku" type="number" min={1} max={500} value={form.skuCount}
            onChange={(e) => set("skuCount")(Math.max(1, Number(e.target.value) || 1))} className="input mt-1.5 w-full" />

          <label htmlFor="grade" className="mt-5 block text-sm font-medium" style={{ color: "var(--text-1)" }}>Resin grade</label>
          <select id="grade" value={form.gradeCode} onChange={(e) => set("gradeCode")(e.target.value)} className="input mt-1.5 w-full">
            {grades.map((g) => <option key={g.code} value={g.code}>{g.name}</option>)}
          </select>

          <label htmlFor="spot" className="mt-5 block text-sm font-medium" style={{ color: "var(--text-1)" }}>
            Current virgin spot price <span style={{ color: "var(--text-2)" }}>(optional, $/lb)</span>
          </label>
          <input id="spot" type="number" step="0.01" min="0" placeholder="Uses our reference if blank"
            value={form.virginSpotPerLb} onChange={(e) => set("virginSpotPerLb")(e.target.value)} className="input mt-1.5 w-full" />
          <p className="mono mt-1.5 text-xs" style={{ color: "var(--text-2)" }}>Reference spot prices are indicative, owner-maintained.</p>
        </div>

        {/* Output ledger */}
        <div className="space-y-6">
          <div className="card p-6 md:p-8">
            {calcError ? (
              <ErrorState message={calcError} onRetry={() => setForm((f) => ({ ...f }))} />
            ) : !result ? (
              <div className="space-y-4">
                {[0, 1, 2].map((i) => <div key={i} className="shimmer rounded-[var(--radius)]" style={{ height: 56 }} />)}
              </div>
            ) : (
              <>
                <LedgerRow label="Virgin spot" sub={`${money(result.inputs.virginSpotPerLb)} / lb`} value={result.virginAnnualCost} />
                <LedgerRow label="ClearLoop fixed" sub={`${money(result.clearloopPerLb)} / lb · ${result.tier?.name || ""}`} value={result.clearloopAnnualCost} brand />
                <div className="mt-2 border-t-2 pt-5" style={{ borderColor: "var(--text-1)" }}>
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <div className="mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-2)" }}>
                        Annual savings · {Math.round(result.pctBelowSpot)}% below spot
                      </div>
                      <StatCounter value={result.annualSavings} prefix="$" className="mono mt-1 block text-4xl font-medium tabular-nums md:text-5xl" />
                    </div>
                    <div className="text-right">
                      <div className="mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-2)" }}>Per-SKU margin impact</div>
                      <div className="mono mt-1 text-2xl tabular-nums" style={{ color: "var(--brand)" }}>{money(result.perSkuMarginImpact)}</div>
                    </div>
                  </div>
                  {busy && <p className="mono mt-3 text-[11px]" style={{ color: "var(--text-2)" }}>recalculating…</p>}
                </div>

                <form onSubmit={onSave} className="mt-7 flex flex-col gap-3 border-t pt-6 sm:flex-row" style={{ borderColor: "var(--hairline)" }}>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name this scenario" className="input flex-1" aria-label="Scenario name" />
                  <button type="submit" disabled={saving} className="btn-primary inline-flex justify-center text-sm disabled:opacity-60">
                    {saving ? <Icon icon="lucide:loader-2" className="h-4 w-4 animate-spin" /> : "Save scenario"}
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Saved scenarios */}
          <div className="card overflow-hidden">
            <div className="border-b px-5 py-4" style={{ borderColor: "var(--hairline)" }}>
              <h2 className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>Saved scenarios</h2>
            </div>
            {scenLoading ? (
              <div className="space-y-3 p-5">
                {[0, 1].map((i) => <div key={i} className="shimmer h-12 rounded-[var(--radius)]" />)}
              </div>
            ) : scenError ? (
              <div className="p-5"><ErrorState message={scenError} onRetry={loadScenarios} /></div>
            ) : scenarios.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm" style={{ color: "var(--text-2)" }}>
                No saved scenarios yet. Save a calculation above to build your business-case library.
              </div>
            ) : (
              <ul className="divide-y" style={{ borderColor: "var(--hairline)" }}>
                {scenarios.map((s) => (
                  <li key={s.id} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[color:var(--surface-2)]">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium" style={{ color: "var(--text-1)" }}>{s.name}</div>
                      <div className="mono text-xs" style={{ color: "var(--text-2)" }}>{lbs(s.annualVolumeLb)} · {s.gradeCode} · {dateShort(s.createdAt)}</div>
                    </div>
                    <div className="mono text-right text-sm tabular-nums" style={{ color: "var(--success, #166534)" }}>{money(s.annualSavings)}</div>
                    <button onClick={() => onExport(s.id)} className="btn-secondary text-xs" aria-label="Export business case PDF">
                      <Icon icon="lucide:download" className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => onDelete(s.id)} className="opacity-50 hover:opacity-100" aria-label="Delete scenario">
                      <Icon icon="lucide:trash-2" className="h-4 w-4" style={{ color: "var(--error, #b91c1c)" }} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function LedgerRow({ label, sub, value, brand }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b py-5" style={{ borderColor: "var(--hairline)" }}>
      <div>
        <div className="text-sm font-medium" style={{ color: brand ? "var(--brand)" : "var(--text-1)" }}>{label}</div>
        <div className="mono mt-0.5 text-xs" style={{ color: "var(--text-2)" }}>{sub}</div>
      </div>
      <div className="mono text-xl tabular-nums md:text-2xl" style={{ color: "var(--text-1)" }}>{money(value)}</div>
    </div>
  );
}