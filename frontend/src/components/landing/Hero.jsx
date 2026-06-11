import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import DisplayHeading from "../DisplayHeading.jsx";
import ShimmerButton from "../effects/ShimmerButton.jsx";

const CLAUSES = ["CERTIFIED PCR", "FIXED PRICE", "40% BELOW SPOT"];

export default function Hero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden" style={{ background: "var(--surface)" }}>
      <div className="mx-auto max-w-[1400px] px-4 pb-20 pt-16 md:px-8 md:pb-28 md:pt-24">
        <p className="mono text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--brand)" }}>
          Annual supply contract · 50K–500K lb
        </p>

        <div className="mt-8 grid items-end gap-12 lg:grid-cols-[1.35fr_1fr]">
          <div className="min-w-0">
            <DisplayHeading level={1} className="max-w-[14ch]">
              Hit Walmart&apos;s 2025 PCR threshold without blowing your margin.
            </DisplayHeading>

            <p className="mt-7 max-w-[52ch] text-base leading-relaxed md:text-lg" style={{ color: "var(--text-2)" }}>
              Fixed-price, certified post-consumer recycled resin on an annual contract —
              with retailer-ready compliance paperwork already formatted. The cost delta is
              the headline; we made it signable.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/register" aria-label="Run the cost delta">
                <ShimmerButton background="var(--brand)" className="text-sm font-medium">
                  Run the cost delta
                </ShimmerButton>
              </Link>
              <a href="#pricing" className="btn-secondary text-sm">See contract terms</a>
            </div>
          </div>

          {/* Clause stack — line-mask reveal, one rule at a time */}
          <div className="border-l pl-0 lg:pl-8" style={{ borderColor: "transparent" }}>
            <div className="mono text-[10px] uppercase tracking-[0.22em]" style={{ color: "var(--text-2)" }}>
              The terms
            </div>
            <div className="mt-4">
              {CLAUSES.map((clause, i) => (
                <div key={clause} className="overflow-hidden border-t py-4" style={{ borderColor: "var(--hairline)" }}>
                  <motion.div
                    initial={reduce ? { y: 0 } : { y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ delay: reduce ? 0 : 0.25 + i * 0.14, duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
                    className="flex items-baseline gap-3"
                  >
                    <span className="mono text-[11px]" style={{ color: "var(--brand)" }}>
                      0{i + 1}
                    </span>
                    <span
                      className="font-[Fraunces] text-2xl font-semibold tracking-tight md:text-3xl"
                      style={{ color: "var(--text-1)" }}
                    >
                      {clause}
                    </span>
                  </motion.div>
                </div>
              ))}
              <div className="border-t" style={{ borderColor: "var(--hairline-strong, var(--text-1))" }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}