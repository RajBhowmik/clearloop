import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

import prisma from "./config/db.js";
import authRoutes from "./routes/auth.js";
import referenceRoutes from "./routes/reference.js";
import calculatorRoutes from "./routes/calculator.js";
import contractRoutes from "./routes/contracts.js";
import complianceRoutes from "./routes/compliance.js";
import auditRoutes from "./routes/audit.js";
import { startScheduler } from "./services/scheduler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "1mb" }));

// In-process rate limiting (single-instance; does not survive scale-out).
app.use("/api", rateLimit({ windowMs: 60_000, max: 200, standardHeaders: true, legacyHeaders: false }));
app.use("/api/auth", rateLimit({ windowMs: 60_000, max: 10, standardHeaders: true, legacyHeaders: false }));

// Health probe.
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", db: "ok" });
  } catch {
    res.status(503).json({ status: "down", db: "fail" });
  }
});

// API routes.
app.use("/api/auth", authRoutes);
app.use("/api", referenceRoutes);
app.use("/api/calculator", calculatorRoutes);
app.use("/api/contracts", contractRoutes);
app.use("/api/compliance", complianceRoutes);
app.use("/api/audit", auditRoutes);

// SPA static serving.
const distPath = path.join(__dirname, "../frontend/dist");
app.use(express.static(distPath));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  res.sendFile(path.join(distPath, "index.html"));
});

// Error sanitization.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === "production" ? "Internal server error" : err.message,
  });
});

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`ClearLoop API listening on :${PORT}`);
  try {
    startScheduler();
  } catch (e) {
    console.error("Scheduler failed to start:", e.message);
  }
});

process.on("SIGTERM", () => server.close(() => prisma.$disconnect()));
process.on("SIGINT", () => server.close(() => prisma.$disconnect()));

export default app;