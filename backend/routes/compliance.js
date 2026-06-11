import express from "express";
import prisma from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { buildCompliancePdf } from "../services/pdf.js";

const router = express.Router();

router.use(requireAuth);

const RETAILERS = ["walmart", "target", "costco"];

function certNumber(retailer) {
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  return `CL-${retailer.toUpperCase().slice(0, 3)}-${stamp}`;
}

router.get("/", async (req, res) => {
  try {
    const docs = await prisma.complianceDoc.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ docs });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.post("/", async (req, res) => {
  try {
    const { retailer, title, contractId } = req.body || {};
    if (!RETAILERS.includes(retailer)) {
      return res.status(400).json({ error: "Choose Walmart, Target or Costco." });
    }
    if (!title) return res.status(400).json({ error: "Give the document a title." });

    let validContractId = null;
    if (contractId) {
      const contract = await prisma.contract.findFirst({
        where: { id: contractId, userId: req.user.id },
      });
      if (contract) validContractId = contract.id;
    }

    const doc = await prisma.complianceDoc.create({
      data: {
        userId: req.user.id,
        contractId: validContractId,
        retailer,
        title: String(title),
        certNumber: certNumber(retailer),
        status: "certified",
      },
    });
    return res.status(201).json({ doc });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const doc = await prisma.complianceDoc.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!doc) return res.status(404).json({ error: "Document not found." });
    return res.json({ doc });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.complianceDoc.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: "Document not found." });
    await prisma.complianceDoc.delete({ where: { id: existing.id, userId: req.user.id } });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.get("/:id/export", async (req, res) => {
  try {
    const doc = await prisma.complianceDoc.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { contract: { include: { grade: true, tier: true } } },
    });
    if (!doc) return res.status(404).json({ error: "Document not found." });
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="compliance-${doc.retailer}-${doc.id.slice(0, 8)}.pdf"`);
    buildCompliancePdf(res, { doc, user });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

export default router;