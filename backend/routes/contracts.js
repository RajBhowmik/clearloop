import express from "express";
import prisma from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { pickTier } from "../utils/calc.js";
import { buildContractPdf } from "../services/pdf.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const contracts = await prisma.contract.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      include: { tier: true, grade: true },
    });
    return res.json({ contracts });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.post("/", async (req, res) => {
  try {
    const { annualVolumeLb, gradeId, termMonths, startDate } = req.body || {};
    const vol = Number(annualVolumeLb);
    if (!vol || vol < 50000) {
      return res.status(400).json({ error: "Minimum annual volume is 50,000 lb." });
    }
    const grade = gradeId
      ? await prisma.resinGrade.findFirst({ where: { id: gradeId, userId: req.user.id } })
      : await prisma.resinGrade.findFirst({ orderBy: { code: "asc" } });
    if (!grade) return res.status(400).json({ error: "Select a resin grade." });

    const tiers = await prisma.volumeTier.findMany();
    const tier = pickTier(tiers, vol);
    if (!tier) return res.status(400).json({ error: "No volume tier matches that quantity." });

    const lockedPricePerLb = Math.min(Number(tier.pricePerLb), Number(grade.pricePerLb));

    const contract = await prisma.contract.create({
      data: {
        userId: req.user.id,
        tierId: tier.id,
        gradeId: grade.id,
        annualVolumeLb: vol,
        lockedPricePerLb: String(lockedPricePerLb),
        termMonths: Number(termMonths) || 12,
        startDate: startDate ? new Date(startDate) : new Date(),
        status: "draft",
      },
      include: { tier: true, grade: true },
    });
    return res.status(201).json({ contract });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const contract = await prisma.contract.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { tier: true, grade: true, complianceDocs: true, auditReports: true },
    });
    if (!contract) return res.status(404).json({ error: "Contract not found." });
    return res.json({ contract });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const existing = await prisma.contract.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: "Contract not found." });

    const { status, volumeDrawnLb, termMonths } = req.body || {};
    const data = {};
    if (status && ["draft", "active", "expired"].includes(status)) data.status = status;
    if (volumeDrawnLb !== undefined) data.volumeDrawnLb = Number(volumeDrawnLb) || 0;
    if (termMonths !== undefined) data.termMonths = Number(termMonths) || existing.termMonths;

    const contract = await prisma.contract.update({
      where: { id: existing.id, userId: req.user.id },
      data,
      include: { tier: true, grade: true },
    });
    return res.json({ contract });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.contract.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: "Contract not found." });
    await prisma.contract.delete({ where: { id: existing.id, userId: req.user.id } });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.get("/:id/document", async (req, res) => {
  try {
    const contract = await prisma.contract.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { tier: true, grade: true },
    });
    if (!contract) return res.status(404).json({ error: "Contract not found." });
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="contract-${contract.id.slice(0, 8)}.pdf"`);
    buildContractPdf(res, { contract, user });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

export default router;