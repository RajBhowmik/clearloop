import SiteNav from "../components/SiteNav.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import Hero from "../components/landing/Hero.jsx";
import TensionSection from "../components/landing/TensionSection.jsx";
import LedgerCalculator from "../components/landing/LedgerCalculator.jsx";
import TheQuarterlyAuditSpine from "../components/landing/TheQuarterlyAuditSpine.jsx";
import BentoFeatures from "../components/landing/BentoFeatures.jsx";
import ProofSection from "../components/landing/ProofSection.jsx";
import PricingSection from "../components/landing/PricingSection.jsx";
import FaqCta from "../components/landing/FaqCta.jsx";

export default function Landing() {
  return (
    <div style={{ background: "var(--surface)" }}>
      <SiteNav />
      <main>
        <Hero />
        <TensionSection />
        <LedgerCalculator />
        <TheQuarterlyAuditSpine />
        <BentoFeatures />
        <ProofSection />
        <PricingSection />
        <FaqCta />
      </main>
      <SiteFooter />
    </div>
  );
}