import { compare, hash } from "bcryptjs";
import type { User } from "@prisma/client";
import { prisma } from "@/lib/auth/prisma";

const EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): boolean {
  return EMAIL_REG.test(email);
}

export async function registerUser(emailInput: string, password: string): Promise<User> {
  const email = normalizeEmail(emailInput);
  if (!validateEmail(email)) {
    throw new Error("INVALID_EMAIL");
  }
  if (password.length < 6) {
    throw new Error("INVALID_PASSWORD");
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    throw new Error("EMAIL_EXISTS");
  }

  const passwordHash = await hash(password, 10);
  return prisma.user.create({
    data: { email, passwordHash },
  });
}

export async function verifyUserPassword(emailInput: string, password: string): Promise<User | null> {
  const email = normalizeEmail(emailInput);
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return null;

  const ok = await compare(password, user.passwordHash);
  return ok ? user : null;
}
