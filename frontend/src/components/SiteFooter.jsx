import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";

export default function SiteFooter() {
  return (
    <footer className="hairline-t" style={{ background: "var(--surface-2)" }}>
      <div className="mx-auto max-w-[1400px] px-4 py-16 md:px-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-[var(--radius)]" style={{ background: "var(--brand)", color: "white" }}>
                <Icon icon="lucide:recycle" className="h-4 w-4" />
              </span>
              <span className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>ClearLoop</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
              Fixed-price certified PCR resin supply contracts and retailer-ready compliance documentation.
            </p>
          </div>

          <FooterCol title="Product" links={[["Cost delta", "#ledger"], ["How it works", "#features"], ["Tranches", "#pricing"], ["Questions", "#faq"]]} />
          <FooterCol title="Account" links={[["Sign in", "/login"], ["Create account", "/register"], ["Dashboard", "/dashboard"]]} />
          <FooterCol title="Documents" links={[["Compliance", "/compliance"], ["Audit reports", "/audit"], ["Contracts", "/contracts"]]} />
        </div>

        <div className="hairline-t mt-12 flex flex-col gap-2 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between" style={{ color: "var(--text-2)" }}>
          <p>ClearLoop is an independent supply business. Indicative pricing shown; resin shipment handled offline.</p>
          <p className="mono">© {new Date().getFullYear()} ClearLoop</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }) {
  return (
    <div>
      <h4 className="mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-2)" }}>{title}</h4>
      <ul className="mt-4 space-y-2.5">
        {links.map(([label, href]) => (
          <li key={label}>
            {href.startsWith("#") ? (
              <a href={href} className="text-sm hover:opacity-70" style={{ color: "var(--text-1)" }}>{label}</a>
            ) : (
              <Link to={href} className="text-sm hover:opacity-70" style={{ color: "var(--text-1)" }}>{label}</Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}