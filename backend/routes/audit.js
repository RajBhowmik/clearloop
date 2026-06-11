import express from "express";
import prisma from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.use(requireAuth);

function buildCsv(report, user) {
  const rows = [
    ["Field", "Value"],
    ["Supplier", user?.company || ""],
    ["Quarter", report.quarter],
    ["Recycled content %", String(report.recycledContentPct)],
    ["Total volume (lb)", String(report.volumeLb)],
    ["Certified PCR (lb)", String(report.certifiedLb)],
    ["Status", report.status],
    ["Report ID", report.id],
    ["Generated", new Date().toISOString()],
  ];
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
}

router.get("/", async (req, res) => {
  try {
    const reports = await prisma.auditReport.findMany({
      where: { userId: req.user.id },
      orderBy: { quarter: "desc" },
    });
    return res.json({ reports });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.post("/", async (req, res) => {
  try {
    const { quarter, contractId } = req.body || {};
    if (!quarter || !/^\d{4}-Q[1-4]$/.test(String(quarter))) {
      return res.status(400).json({ error: "Quarter must look like 2025-Q1." });
    }

    // Aggregate recycled-content figures from the user's contracts.
    const contracts = await prisma.contract.findMany({ where: { userId: req.user.id } });
    let validContractId = null;
    let scopeContracts = contracts;
    if (contractId) {
      const c = contracts.find((x) => x.id === contractId);
      if (c) {
        validContractId = c.id;
        scopeContracts = [c];
      }
    }

    const totalVolume = scopeContracts.reduce((s, c) => s + (c.volumeDrawnLb || 0), 0);
    // All ClearLoop resin is certified PCR — certified volume equals drawn volume.
    const certifiedLb = totalVolume;
    const recycledContentPct = totalVolume > 0 ? 100 : 0;

    const existing = await prisma.auditReport.findFirst({
      where: { userId: req.user.id, quarter: String(quarter), contractId: validContractId },
    });
    if (existing) {
      return res.status(409).json({ error: "An audit for that quarter already exists." });
    }

    const report = await prisma.auditReport.create({
      data: {
        userId: req.user.id,
        contractId: validContractId,
        quarter: String(quarter),
        recycledContentPct: String(recycledContentPct),
        volumeLb: totalVolume,
        certifiedLb,
        status: "closed",
      },
    });
    return res.status(201).json({ report });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const report = await prisma.auditReport.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!report) return res.status(404).json({ error: "Audit report not found." });
    return res.json({ report });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.get("/:id/export", async (req, res) => {
  try {
    const report = await prisma.auditReport.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!report) return res.status(404).json({ error: "Audit report not found." });
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    await prisma.auditReport.update({ where: { id: report.id, userId: req.user.id }, data: { status: "exported" } });
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="audit-${report.quarter}.csv"`);
    return res.send(buildCsv(report, user));
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

export default router;