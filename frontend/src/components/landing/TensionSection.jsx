import Reveal from "../Reveal.jsx";
import Eyebrow from "../Eyebrow.jsx";
import PullQuote from "../PullQuote.jsx";
import MarqueeBand from "../MarqueeBand.jsx";

const MANDATE_LINES = [
  "Recycled content thresholds on private-label packaging",
  "Supplier sustainability scorecards tied to shelf space",
  "Annual reporting against documented PCR percentages",
  "Audit-ready certification at the SKU level",
];

export default function TensionSection() {
  return (
    <Reveal as="section" className="py-24 md:py-32" style={{ background: "var(--surface)" }}>
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0">
            <Eyebrow>The squeeze</Eyebrow>
            <PullQuote attribution="The reality for a 5–50 person procurement team" className="mt-6">
              Incumbent resin houses tier for volumes you&apos;ll never hit. The mandate
              doesn&apos;t care — and virgin spot will wreck the margin you have left.
            </PullQuote>
          </div>

          <div className="min-w-0 lg:border-l lg:pl-8" style={{ borderColor: "var(--hairline)" }}>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
              The 2025 retailer mandate lands on the supplier, not the retailer. With no
              analyst on staff, the squeeze comes from both sides at once:
            </p>
            <ul className="mt-6 space-y-0">
              {MANDATE_LINES.map((line) => (
                <li
                  key={line}
                  className="border-t py-3 text-sm leading-relaxed"
                  style={{ borderColor: "var(--hairline)", color: "var(--text-1)" }}
                >
                  {line}
                </li>
              ))}
              <li className="border-t" style={{ borderColor: "var(--hairline)" }} />
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-16">
        <MarqueeBand
          variant="tight"
          items={[
            "PCR THRESHOLD 2025",
            "SUPPLIER SCORECARD",
            "VIRGIN SPOT VOLATILITY",
            "SKU-LEVEL CERTIFICATION",
            "ANNUAL REPORTING CYCLE",
          ]}
        />
      </div>
    </Reveal>
  );
}