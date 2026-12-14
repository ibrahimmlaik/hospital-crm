// Creates (or resets) a local admin account from SEED_ADMIN_* values in .env.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const email = process.env.SEED_ADMIN_EMAIL;
const password = process.env.SEED_ADMIN_PASSWORD;
if (!email || !password) throw new Error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env");

const prisma = new PrismaClient();
const passwordHash = await bcrypt.hash(password, 10);
await prisma.user.upsert({
  where: { email },
  update: { passwordHash, role: "ADMIN", status: "ACTIVE", isApproved: true },
  create: { email, passwordHash, name: "Local Admin", role: "ADMIN", status: "ACTIVE", isApproved: true },
});
console.log(`Admin ready: ${email}`);
await prisma.$disconnect();
