import express from "express";
import prisma from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { computeCostDelta, pickTier } from "../utils/calc.js";
import { buildBusinessCasePdf } from "../services/pdf.js";

const router = express.Router();

// Public deterministic compute — powers landing ledger and the app calculator.
router.post("/compute", async (req, res) => {
  try {
    const { annualVolumeLb, skuCount, virginSpotPerLb, gradeCode } = req.body || {};
    const vol = Number(annualVolumeLb);
    if (!vol || vol <= 0) return res.status(400).json({ error: "Enter an annual volume greater than zero." });

    const grade = gradeCode
      ? await prisma.resinGrade.findUnique({ where: { code: gradeCode } })
      : await prisma.resinGrade.findFirst({ orderBy: { code: "asc" } });
    if (!grade) return res.status(400).json({ error: "Unknown resin grade." });

    const tiers = await prisma.volumeTier.findMany();
    const tier = pickTier(tiers, vol);
    // ClearLoop landed price: the lower of the tier price and the grade list price.
    const clearloopPerLb = tier
      ? Math.min(Number(tier.pricePerLb), Number(grade.pricePerLb))
      : Number(grade.pricePerLb);

    let virgin = Number(virginSpotPerLb);
    if (!virgin || virgin <= 0) {
      const spot = await prisma.spotPrice.findFirst({
        where: { gradeCode: grade.code },
        orderBy: { effectiveDate: "desc" },
      });
      virgin = spot ? Number(spot.virginPricePerLb) : 0;
    }

    const result = computeCostDelta({
      annualVolumeLb: vol,
      skuCount,
      virginSpotPerLb: virgin,
      clearloopPerLb,
    });

    return res.json({
      inputs: { annualVolumeLb: vol, skuCount: Number(skuCount) || 1, virginSpotPerLb: virgin, gradeCode: grade.code },
      clearloopPerLb,
      tier: tier ? { id: tier.id, name: tier.name } : null,
      grade: { code: grade.code, name: grade.name },
      ...result,
    });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

// Saved scenarios (authenticated).
router.get("/scenarios", requireAuth, async (req, res) => {
  try {
    const scenarios = await prisma.scenario.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ scenarios });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.post("/scenarios", requireAuth, async (req, res) => {
  try {
    const { name, annualVolumeLb, skuCount, virginSpotPerLb, gradeCode, clearloopPerLb, annualSavings, perSkuMarginImpact } = req.body || {};
    if (!name) return res.status(400).json({ error: "Name your scenario before saving." });
    const scenario = await prisma.scenario.create({
      data: {
        userId: req.user.id,
        name: String(name),
        annualVolumeLb: Number(annualVolumeLb) || 0,
        skuCount: Number(skuCount) || 1,
        virginSpotPerLb: String(Number(virginSpotPerLb) || 0),
        gradeCode: String(gradeCode || "PCR-HDPE"),
        clearloopPerLb: String(Number(clearloopPerLb) || 0),
        annualSavings: String(Number(annualSavings) || 0),
        perSkuMarginImpact: String(Number(perSkuMarginImpact) || 0),
      },
    });
    return res.status(201).json({ scenario });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.get("/scenarios/:id", requireAuth, async (req, res) => {
  try {
    const scenario = await prisma.scenario.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!scenario) return res.status(404).json({ error: "Scenario not found." });
    return res.json({ scenario });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.delete("/scenarios/:id", requireAuth, async (req, res) => {
  try {
    const existing = await prisma.scenario.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: "Scenario not found." });
    await prisma.scenario.delete({ where: { id: existing.id, userId: req.user.id } });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.get("/scenarios/:id/export", requireAuth, async (req, res) => {
  try {
    const scenario = await prisma.scenario.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!scenario) return res.status(404).json({ error: "Scenario not found." });
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="business-case-${scenario.id.slice(0, 8)}.pdf"`);
    buildBusinessCasePdf(res, { scenario, user });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

export default router;