import { Link } from "react-router-dom";
import Reveal from "../Reveal.jsx";
import Eyebrow from "../Eyebrow.jsx";
import DisplayHeading from "../DisplayHeading.jsx";
import FAQRow from "../FAQRow.jsx";
import ShimmerButton from "../effects/ShimmerButton.jsx";

const FAQS = [
  {
    q: "Why annual commitment only?",
    a: "Fixed pricing requires us to plan feedstock and depolymerization capacity for the year. An annual take-or-pay contract is what makes a locked price possible — there are no spot sales.",
  },
  {
    q: "What is the minimum order?",
    a: "The smallest tranche is 50,000 lb per year. Tranches scale to 500,000 lb, calibrated to small-supplier annual volumes rather than enterprise quantities.",
  },
  {
    q: "Is the certification valid for retailer reporting?",
    a: "Yes. All resin is certified post-consumer recycled content, and every quarterly audit export is pre-formatted for Walmart, Target and Costco supplier sustainability reporting cycles.",
  },
  {
    q: "How is the price locked?",
    a: "Your locked price per pound is fixed for the full contract term and recorded on the signed contract document. It does not move with virgin spot volatility.",
  },
  {
    q: "Do you ship the resin too?",
    a: "ClearLoop handles contracting, pricing, compliance documentation and audit reporting in this platform. The physical resin shipment is a coordinated offline operation under the same contract.",
  },
];

export default function FaqCta() {
  return (
    <>
      <Reveal as="section" id="faq" className="py-24 md:py-32" style={{ background: "var(--surface-2)" }}>
        <div className="mx-auto max-w-3xl px-4 md:px-8">
          <Eyebrow>Before you sign</Eyebrow>
          <DisplayHeading level={2} className="mt-4">Procurement questions, answered plainly.</DisplayHeading>
          <div className="mt-10 divide-y" style={{ borderColor: "var(--hairline)" }}>
            {FAQS.map((f) => (
              <FAQRow key={f.q} question={f.q} answer={f.a} />
            ))}
          </div>
        </div>
      </Reveal>

      {/* Final CTA — ruled signature band */}
      <section className="border-y" style={{ borderColor: "var(--text-1)", background: "var(--surface)" }}>
        <div className="mx-auto max-w-[1400px] px-4 py-20 md:px-8 md:py-28">
          <p className="mono text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--brand)" }}>
            Countersignature
          </p>
          <DisplayHeading level={1} className="mt-6 max-w-[18ch]">
            Reserve a 50K lb tranche and lock your 2025 compliance.
          </DisplayHeading>
          <p className="mt-6 max-w-xl text-base leading-relaxed" style={{ color: "var(--text-2)" }}>
            Before feedstock plans for the year. Run the cost delta, model your tranche, and
            walk into the conversation with the business case already done.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link to="/register" aria-label="Model your contract">
              <ShimmerButton background="var(--brand)" className="text-sm font-medium">
                Model your contract
              </ShimmerButton>
            </Link>
            <Link to="/login" className="btn-secondary text-sm">Sign in</Link>
          </div>
        </div>
      </section>
    </>
  );
}