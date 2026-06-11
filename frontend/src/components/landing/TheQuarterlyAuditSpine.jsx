import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react";
import Eyebrow from "../Eyebrow.jsx";
import DisplayHeading from "../DisplayHeading.jsx";

// SIGNATURE MOMENT — the quarterly audit spine.
// A scroll-pinned contract spine: each fiscal quarter's recycled-content audit
// summary stamps onto a hairline ledger, threaded out to the retailer reporting
// cycle. Dramatises the self-renewing compliance relationship.

const QUARTERS = [
  { q: "2025 · Q1", pct: 100, lbs: "50,000 lb", retailer: "Walmart", status: "Exported" },
  { q: "2025 · Q2", pct: 100, lbs: "112,500 lb", retailer: "Walmart", status: "Exported" },
  { q: "2025 · Q3", pct: 100, lbs: "168,000 lb", retailer: "Target", status: "Exported" },
  { q: "2025 · Q4", pct: 100, lbs: "200,000 lb", retailer: "Costco", status: "Exported" },
];

export default function TheQuarterlyAuditSpine() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  if (reduce) {
    return (
      <section style={{ background: "var(--text-1)" }} className="py-24">
        <SpineHeader light />
        <div className="mx-auto mt-12 max-w-3xl px-4 md:px-8">
          {QUARTERS.map((row, i) => (
            <StaticStamp key={row.q} row={row} index={i} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative" style={{ height: "320vh", background: "var(--text-1)" }}>
      <div className="sticky top-0 flex min-h-[100dvh] flex-col overflow-hidden py-16">
        <SpineHeader light />

        <div className="relative mx-auto mt-10 w-full max-w-3xl flex-1 px-4 md:px-8">
          {/* the spine */}
          <div
            className="absolute bottom-0 left-8 top-0 w-px md:left-12"
            style={{ background: "rgba(255,255,255,0.18)" }}
          />
          <motion.div
            className="absolute left-8 top-0 w-px md:left-12"
            style={{
              background: "var(--brand)",
              scaleY: scrollYProgress,
              transformOrigin: "top",
              bottom: 0,
            }}
          />

          <div className="relative space-y-6 pl-16 md:pl-24">
            {QUARTERS.map((row, i) => (
              <Stamp
                key={row.q}
                row={row}
                index={i}
                total={QUARTERS.length}
                progress={scrollYProgress}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function SpineHeader({ light }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 md:px-8">
      <Eyebrow accent>The retention spine</Eyebrow>
      <DisplayHeading level={2} className="mt-4" style={light ? { color: "white" } : undefined}>
        It keeps doing this every quarter.
      </DisplayHeading>
      <p className="mt-5 max-w-xl text-sm leading-relaxed" style={{ color: light ? "rgba(255,255,255,0.7)" : "var(--text-2)" }}>
        Every quarter your recycled-content audit stamps itself onto the ledger — already
        formatted for the retailer&apos;s sustainability reporting cycle. You just forward it.
      </p>
    </div>
  );
}

function Stamp({ row, index, total, progress }) {
  const slice = 1 / total;
  const start = index * slice * 0.85;
  const mid = start + slice * 0.4;

  const opacity = useTransform(progress, [start, mid], [0, 1]);
  const x = useTransform(progress, [start, mid], [24, 0]);
  const scale = useTransform(progress, [start, mid], [0.96, 1]);

  return (
    <motion.div style={{ opacity, x, scale }} className="relative">
      {/* node on the spine */}
      <div
        className="absolute -left-[3.55rem] top-3 h-2.5 w-2.5 rounded-full ring-4 md:-left-[5.05rem]"
        style={{ background: "var(--brand)", ["--tw-ring-color"]: "var(--text-1)" }}
      />
      <StampCard row={row} />
    </motion.div>
  );
}

function StaticStamp({ row, index }) {
  return (
    <div className="relative mb-6">
      <StampCard row={row} />
    </div>
  );
}

function StampCard({ row }) {
  return (
    <div
      className="rounded-[var(--radius)] border p-5"
      style={{ borderColor: "rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.04)" }}
    >
      <div className="flex items-center justify-between gap-4">
        <span className="mono text-xs uppercase tracking-[0.18em]" style={{ color: "rgba(255,255,255,0.6)" }}>{row.q}</span>
        <span
          className="mono inline-flex items-center gap-1.5 rounded-[var(--radius)] border px-2 py-1 text-[10px] uppercase tracking-[0.14em]"
          style={{ borderColor: "var(--brand)", color: "var(--brand)" }}
        >
          <Icon icon="lucide:badge-check" className="h-3 w-3" />
          {row.status}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-4">
        <Figure label="Recycled" value={`${row.pct}%`} />
        <Figure label="Certified PCR" value={row.lbs} />
        <Figure label="Routed to" value={row.retailer} />
      </div>
    </div>
  );
}

function Figure({ label, value }) {
  return (
    <div>
      <div className="mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "rgba(255,255,255,0.5)" }}>{label}</div>
      <div className="mono mt-1 text-base tabular-nums" style={{ color: "white" }}>{value}</div>
    </div>
  );
}