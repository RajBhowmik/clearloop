import express from "express";
import bcrypt from "bcryptjs";
import prisma from "../config/db.js";
import { signToken, requireAuth } from "../middleware/auth.js";

const router = express.Router();

function publicUser(u) {
  return { id: u.id, email: u.email, name: u.name, company: u.company, createdAt: u.createdAt };
}

router.post("/register", async (req, res) => {
  try {
    const { email, password, name, company } = req.body || {};
    if (!email || !password || !name || !company) {
      return res.status(400).json({ error: "Email, password, name and company are required." });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters." });
    }
    const existing = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } });
    if (existing) {
      return res.status(409).json({ error: "That email is already registered. Try signing in." });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await prisma.user.create({
      data: { email: String(email).toLowerCase(), passwordHash, name, company },
    });
    const token = signToken({ sub: user.id, email: user.email });
    return res.status(201).json({ token, user: publicUser(user) });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    const user = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } });
    if (!user) return res.status(401).json({ error: "Those credentials do not match an account." });
    const ok = await bcrypt.compare(String(password), user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Those credentials do not match an account." });
    const token = signToken({ sub: user.id, email: user.email });
    return res.json({ token, user: publicUser(user) });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: "Account not found." });
    return res.json({ user: publicUser(user) });
  } catch (err) {
    return res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

export default router;