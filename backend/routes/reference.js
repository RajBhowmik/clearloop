import express from "express";
import prisma from "../config/db.js";

const router = express.Router();

// Public reference data powering the pricing section and calculator.

router.get("/tiers", async (req, res) => {
  try {
    const tiers = await prisma.volumeTier.findMany({ orderBy: { sortOrder: "asc" } });
    return res.json({ tiers });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.get("/grades", async (req, res) => {
  try {
    const grades = await prisma.resinGrade.findMany({ orderBy: { code: "asc" } });
    return res.json({ grades });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.get("/spot-prices", async (req, res) => {
  try {
    // Latest spot price per grade code.
    const all = await prisma.spotPrice.findMany({ orderBy: { effectiveDate: "desc" } });
    const latestByGrade = {};
    for (const p of all) {
      if (!latestByGrade[p.gradeCode]) latestByGrade[p.gradeCode] = p;
    }
    return res.json({ spotPrices: Object.values(latestByGrade), note: "Indicative reference prices, owner-maintained." });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

export default router;