import { Icon } from "@iconify/react";
import { motion } from "framer-motion";
import Reveal from "../Reveal.jsx";
import Eyebrow from "../Eyebrow.jsx";
import DisplayHeading from "../DisplayHeading.jsx";
import SpotlightCard from "../SpotlightCard.jsx";
import MagneticCard from "../MagneticCard.jsx";
import BorderBeam from "../effects/BorderBeam.jsx";
import { staggerContainer, fadeUp } from "../../lib/motion-presets";

export default function BentoFeatures() {
  return (
    <Reveal as="section" id="features" className="py-24 md:py-32" style={{ background: "var(--surface)" }}>
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="max-w-2xl">
          <Eyebrow>How it works</Eyebrow>
          <DisplayHeading level={2} className="mt-4">Four structural mechanisms, not four perks.</DisplayHeading>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-12%" }}
          className="mt-12 grid gap-5 md:grid-cols-3 md:grid-rows-2"
        >
          {/* Anchor tile — wide, with BorderBeam */}
          <motion.div variants={fadeUp} className="md:col-span-2 md:row-span-2">
            <MagneticCard className="card relative h-full overflow-hidden p-7 md:p-9">
              <BorderBeam colorFrom="#1d4ed8" colorTo="#166534" duration={14} />
              <span className="mono text-[11px]" style={{ color: "var(--brand)" }}>01</span>
              <div className="mt-5 grid h-11 w-11 place-items-center rounded-[var(--radius)]" style={{ background: "var(--brand-tint, rgba(29,78,216,0.1))" }}>
                <Icon icon="lucide:file-signature" className="h-5 w-5" style={{ color: "var(--brand)" }} />
              </div>
              <h3 className="mt-6 font-[Fraunces] text-2xl font-semibold tracking-tight md:text-3xl" style={{ color: "var(--text-1)" }}>
                Fixed-price annual contract
              </h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
                One locked price per pound for the full term. No spot exposure, no quarterly
                renegotiation. This is the prerequisite — you cannot defend a margin you can&apos;t predict.
              </p>
              <div className="mono mt-8 flex items-end gap-2">
                <span className="text-4xl tabular-nums md:text-5xl" style={{ color: "var(--text-1)" }}>$0.50</span>
                <span className="mb-1 text-sm" style={{ color: "var(--text-2)" }}>/ lb · locked</span>
              </div>
            </MagneticCard>
          </motion.div>

          <BentoTile
            n="02"
            icon="lucide:layers"
            title="MOQ tiering"
            body="Tranches calibrated to small-supplier annual volumes — 50K to 500K lb — so you qualify for contract pricing without enterprise quantities."
            figure="50K–500K"
            unit="lb / yr"
          />
          <BentoTile
            n="03"
            icon="lucide:clipboard-check"
            title="Quarterly audit report"
            body="Recycled-content audit summaries aggregate automatically and export pre-formatted for retailer reporting cycles."
            figure="100%"
            unit="certified PCR"
          />
        </motion.div>
      </div>
    </Reveal>
  );
}

function BentoTile({ n, icon, title, body, figure, unit }) {
  return (
    <motion.div variants={fadeUp}>
      <SpotlightCard variant="edge" className="card h-full p-6">
        <span className="mono text-[11px]" style={{ color: "var(--brand)" }}>{n}</span>
        <div className="mt-4 grid h-10 w-10 place-items-center rounded-[var(--radius)]" style={{ background: "var(--surface-2)" }}>
          <Icon icon={icon} className="h-5 w-5" style={{ color: "var(--text-1)" }} />
        </div>
        <h3 className="mt-5 text-lg font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>{title}</h3>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{body}</p>
        <div className="mono mt-5 flex items-end gap-1.5 border-t pt-4" style={{ borderColor: "var(--hairline)" }}>
          <span className="text-2xl tabular-nums" style={{ color: "var(--text-1)" }}>{figure}</span>
          <span className="mb-0.5 text-xs" style={{ color: "var(--text-2)" }}>{unit}</span>
        </div>
      </SpotlightCard>
    </motion.div>
  );
}