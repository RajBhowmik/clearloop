import Reveal from "../Reveal.jsx";
import Eyebrow from "../Eyebrow.jsx";
import TestimonialCard from "../TestimonialCard.jsx";
import StatCounter from "../StatCounter.jsx";

export default function ProofSection() {
  return (
    <Reveal as="section" className="py-24 md:py-32" style={{ background: "var(--surface-2)" }}>
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <Eyebrow>The moat</Eyebrow>
        <div className="mt-8 grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div className="min-w-0">
            <TestimonialCard
              variant="editorial"
              quote="ClearLoop is not a broker reselling spot resin. It is a supply business with its own feedstock and a depolymerization process that produces virgin-grade PCR — which is exactly why the price can be fixed for a year."
              name="How the supply works"
              role="Exclusive feedstock · proprietary depolymerization · certified resin"
            />
          </div>

          <div className="min-w-0 lg:border-l lg:pl-10" style={{ borderColor: "var(--hairline)" }}>
            <div className="space-y-8">
              <Stat value={50000} suffix=" lb" label="Smallest annual tranche" hint="No enterprise minimums" />
              <Stat value={40} suffix="%" label="Indicative delta below virgin spot" hint="Grade-dependent" />
              <Stat value={4} suffix=" / yr" label="Retailer-ready audit exports" hint="One per quarter" />
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function Stat({ value, suffix, label, hint }) {
  return (
    <div className="border-t pt-5" style={{ borderColor: "var(--hairline)" }}>
      <StatCounter value={value} suffix={suffix} className="mono block text-4xl font-medium tabular-nums" />
      <div className="mt-2 text-sm font-medium" style={{ color: "var(--text-1)" }}>{label}</div>
      <div className="mono mt-0.5 text-xs" style={{ color: "var(--text-2)" }}>{hint}</div>
    </div>
  );
}