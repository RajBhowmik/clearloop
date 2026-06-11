import prisma from "../config/db.js";

// Seeds reference data: resin grades, MOQ volume tiers, virgin spot prices.
// Idempotent — safe to run on every boot.
async function seed() {
  const grades = [
    { code: "PCR-HDPE", name: "Certified PCR HDPE", pricePerLb: "0.5200" },
    { code: "PCR-PET", name: "Certified PCR PET", pricePerLb: "0.5800" },
    { code: "PCR-PP", name: "Certified PCR Polypropylene", pricePerLb: "0.6100" },
  ];
  for (const g of grades) {
    await prisma.resinGrade.upsert({
      where: { code: g.code },
      update: { name: g.name, pricePerLb: g.pricePerLb, certified: true },
      create: { ...g, certified: true },
    });
  }

  const tiers = [
    { name: "Starter tranche", minLb: 50000, maxLb: 199999, pricePerLb: "0.6500", mostCommon: false, sortOrder: 1 },
    { name: "Standard tranche", minLb: 200000, maxLb: 499999, pricePerLb: "0.5800", mostCommon: true, sortOrder: 2 },
    { name: "Scale tranche", minLb: 500000, maxLb: 2000000, pricePerLb: "0.5000", mostCommon: false, sortOrder: 3 },
  ];
  // Tiers have no natural unique key beyond name — clear and reseed deterministically.
  const existingTiers = await prisma.volumeTier.count();
  if (existingTiers === 0) {
    for (const t of tiers) {
      await prisma.volumeTier.create({ data: t });
    }
  }

  const spotCount = await prisma.spotPrice.count();
  if (spotCount === 0) {
    const spots = [
      { gradeCode: "PCR-HDPE", virginPricePerLb: "0.8700" },
      { gradeCode: "PCR-PET", virginPricePerLb: "0.9600" },
      { gradeCode: "PCR-PP", virginPricePerLb: "1.0200" },
    ];
    for (const s of spots) {
      await prisma.spotPrice.create({ data: s });
    }
  }

  console.log("Seed complete: grades, tiers, spot prices ensured.");
}

seed()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });