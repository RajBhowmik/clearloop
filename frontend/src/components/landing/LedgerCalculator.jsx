import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import Reveal from "../Reveal.jsx";
import Eyebrow from "../Eyebrow.jsx";
import DisplayHeading from "../DisplayHeading.jsx";
import StatCounter from "../StatCounter.jsx";
import { computeDelta } from "../../services/api";
import { money, lbs } from "../../lib/format";

export default function LedgerCalculator() {
  const [volume, setVolume] = useState(200000);
  const [skus, setSkus] = useState(8);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const debounce = useRef(null);

  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      setBusy(true);
      setError("");
      computeDelta({ annualVolumeLb: volume, skuCount: skus, gradeCode: "PCR-HDPE" })
        .then(setResult)
        .catch((e) => setError(e.message))
        .finally(() => setBusy(false));
    }, 300);
    return () => debounce.current && clearTimeout(debounce.current);
  }, [volume, skus]);

  const pct = useMemo(() => (result ? Math.round(result.pctBelowSpot) : 0), [result]);

  return (
    <Reveal as="section" id="ledger" className="py-24 md:py-32" style={{ background: "var(--surface-2)" }}>
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="max-w-2xl">
          <Eyebrow accent>The proof</Eyebrow>
          <DisplayHeading level={2} className="mt-4">Your defensible business case, already done.</DisplayHeading>
          <p className="mt-5 text-base leading-relaxed" style={{ color: "var(--text-2)" }}>
            Two figures on opposing rules — virgin spot against ClearLoop&apos;s fixed landed price —
            resolving to a single savings line. Numbers as proof, not persuasion.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          {/* Inputs */}
          <div className="card p-6 md:p-8">
            <div className="mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-2)" }}>Inputs</div>

            <label htmlFor="ledger-vol" className="mt-6 block text-sm font-medium" style={{ color: "var(--text-1)" }}>
              Annual volume
            </label>
            <div className="mt-2 flex items-center gap-3">
              <input
                id="ledger-vol"
                type="range"
                min={50000}
                max={500000}
                step={10000}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full accent-[var(--brand)]"
              />
            </div>
            <div className="mono mt-1 text-lg tabular-nums" style={{ color: "var(--text-1)" }}>{lbs(volume)}</div>

            <label htmlFor="ledger-sku" className="mt-7 block text-sm font-medium" style={{ color: "var(--text-1)" }}>
              SKU count
            </label>
            <input
              id="ledger-sku"
              type="number"
              min={1}
              max={500}
              value={skus}
              onChange={(e) => setSkus(Math.max(1, Number(e.target.value) || 1))}
              className="input mt-2 w-full"
            />

            <Link to="/register" className="btn-secondary mt-7 inline-flex w-full justify-center text-sm">
              <Icon icon="lucide:calculator" className="mr-2 h-4 w-4" />
              Open the full calculator
            </Link>
          </div>

          {/* Ledger output */}
          <div className="card p-6 md:p-8">
            {error ? (
              <div className="grid min-h-[280px] place-items-center text-center">
                <div>
                  <Icon icon="lucide:alert-triangle" className="mx-auto h-7 w-7" style={{ color: "var(--error, #b91c1c)" }} />
                  <p className="mt-3 text-sm" style={{ color: "var(--text-1)" }}>{error}</p>
                  <button onClick={() => setVolume((v) => v)} className="btn-secondary mt-4 text-sm">Try again</button>
                </div>
              </div>
            ) : !result ? (
              <div className="space-y-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="shimmer rounded-[var(--radius)]" style={{ height: 56 }} />
                ))}
              </div>
            ) : (
              <div>
                <LedgerRow
                  label="Virgin spot"
                  sub={`${money(result.inputs.virginSpotPerLb)} / lb`}
                  value={result.virginAnnualCost}
                />
                <LedgerRow
                  label="ClearLoop fixed"
                  sub={`${money(result.clearloopPerLb)} / lb · ${result.tier?.name || "tranche"}`}
                  value={result.clearloopAnnualCost}
                  brand
                />

                {/* Balance line */}
                <div className="mt-2 border-t-2 pt-5" style={{ borderColor: "var(--text-1)" }}>
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <div className="mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-2)" }}>
                        Annual savings · {pct}% below spot
                      </div>
                      <StatCounter
                        value={result.annualSavings}
                        prefix="$"
                        className="mono mt-1 block text-4xl font-medium tabular-nums md:text-5xl"
                      />
                    </div>
                    <div className="text-right">
                      <div className="mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-2)" }}>
                        Per-SKU impact
                      </div>
                      <div className="mono mt-1 text-xl tabular-nums" style={{ color: "var(--brand)" }}>
                        {money(result.perSkuMarginImpact)}
                      </div>
                    </div>
                  </div>
                  {busy && (
                    <p className="mono mt-3 text-[11px]" style={{ color: "var(--text-2)" }}>recalculating…</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Reveal>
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