import { PrismaClient } from "@prisma/client";

// Single Prisma client instance reused across the process.
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "production" ? ["error"] : ["error", "warn"],
});

export default prisma;