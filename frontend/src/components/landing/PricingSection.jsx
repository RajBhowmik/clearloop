import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Reveal from "../Reveal.jsx";
import Eyebrow from "../Eyebrow.jsx";
import DisplayHeading from "../DisplayHeading.jsx";
import PricingTier from "../PricingTier.jsx";
import { getTiers } from "../../services/api";
import { staggerContainer, fadeUp } from "../../lib/motion-presets";
import { shortLbs, money } from "../../lib/format";

export default function PricingSection() {
  const [tiers, setTiers] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    getTiers().then((d) => setTiers(d.tiers)).catch((e) => setError(e.message));
  }, []);

  return (
    <Reveal as="section" id="pricing" className="py-24 md:py-32" style={{ background: "var(--surface)" }}>
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="max-w-2xl">
          <Eyebrow accent>Tranches</Eyebrow>
          <DisplayHeading level={2} className="mt-4">Annual contracts only — so we can plan your feedstock.</DisplayHeading>
          <p className="mt-5 text-base leading-relaxed" style={{ color: "var(--text-2)" }}>
            Take-or-pay tranches sized to small-supplier throughput. Indicative pricing of
            $0.50–0.65 per pound, grade-dependent. ClearLoop does not transact spot sales.
          </p>
        </div>

        {error ? (
          <div className="card mt-12 p-8 text-center">
            <p className="text-sm" style={{ color: "var(--text-1)" }}>Could not load tranche pricing. {error}</p>
            <button className="btn-secondary mt-4 text-sm" onClick={() => window.location.reload()}>Reload</button>
          </div>
        ) : !tiers ? (
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="shimmer rounded-[var(--radius)]" style={{ height: 360 }} />
            ))}
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-10%" }}
            className="mt-12 grid items-stretch gap-6 md:grid-cols-3"
          >
            {tiers.map((t) => (
              <motion.div key={t.id} variants={fadeUp}>
                <PricingTier
                  variant="editorial"
                  name={t.name}
                  price={`${money(t.pricePerLb)}`}
                  period="/ lb"
                  description={`${shortLbs(t.minLb)} – ${shortLbs(t.maxLb)} committed annually`}
                  featured={t.mostCommon}
                  badge={t.mostCommon ? "Most common" : undefined}
                  features={[
                    "Locked price for the full term",
                    "Certified PCR, audit-ready",
                    "Quarterly recycled-content reports",
                    "Walmart, Target and Costco formats",
                  ]}
                  cta={{
                    label: "Model this tranche",
                    onClick: () => navigate("/register"),
                  }}
                />
              </motion.div>
            ))}
          </motion.div>
        )}

        <p className="mono mt-8 text-xs" style={{ color: "var(--text-2)" }}>
          Compliance documents and quarterly audit exports are bundled with every tranche. No spot sales.
        </p>
      </div>
    </Reveal>
  );
}