import cron from "node-cron";
import prisma from "../config/db.js";

// Quarterly recycled-content audit aggregation.
// In production this would run at quarter boundaries; here we register a daily
// idempotent pass that ensures every active contract has a closed audit row for
// the current quarter, aggregating drawn volume into certified PCR figures.

function currentQuarter(d = new Date()) {
  const q = Math.floor(d.getMonth() / 3) + 1;
  return `${d.getFullYear()}-Q${q}`;
}

export async function runQuarterlyAggregation() {
  const quarter = currentQuarter();
  const contracts = await prisma.contract.findMany({ where: { status: "active" } });
  let created = 0;
  for (const c of contracts) {
    const existing = await prisma.auditReport.findFirst({
      where: { userId: c.userId, contractId: c.id, quarter },
    });
    if (existing) continue;
    const certifiedLb = c.volumeDrawnLb || 0;
    await prisma.auditReport.create({
      data: {
        userId: c.userId,
        contractId: c.id,
        quarter,
        recycledContentPct: String(certifiedLb > 0 ? 100 : 0),
        volumeLb: certifiedLb,
        certifiedLb,
        status: "closed",
      },
    });
    created++;
  }
  if (created > 0) console.log(`Quarterly aggregation: created ${created} audit report(s) for ${quarter}.`);
  return created;
}

export function startScheduler() {
  // Daily at 02:00 — idempotent, will only create missing rows.
  cron.schedule("0 2 * * *", () => {
    runQuarterlyAggregation().catch((e) => console.error("Aggregation failed:", e.message));
  });
  console.log("Scheduler started: quarterly audit aggregation registered (daily 02:00).");
}