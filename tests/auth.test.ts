import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

vi.mock("bcryptjs", () => ({
  hash: vi.fn(),
  compare: vi.fn(),
}));

import { prisma } from "@/lib/auth/prisma";
import { compare, hash } from "bcryptjs";
import { registerUser, verifyUserPassword } from "@/lib/auth/user-service";

describe("auth user service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers user with hashed password", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null);
    vi.mocked(hash).mockResolvedValueOnce("hashed");
    vi.mocked(prisma.user.create).mockResolvedValueOnce({
      id: "u1",
      email: "a@test.com",
      passwordHash: "hashed",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const user = await registerUser("A@Test.com", "123456");
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: "a@test.com" } });
    expect(hash).toHaveBeenCalledWith("123456", 10);
    expect(user.email).toBe("a@test.com");
  });

  it("fails when email already exists", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({
      id: "u1",
      email: "a@test.com",
      passwordHash: "hashed",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await expect(registerUser("a@test.com", "123456")).rejects.toThrow("EMAIL_EXISTS");
  });

  it("verifies credentials", async () => {
    const mockedUser = {
      id: "u1",
      email: "a@test.com",
      passwordHash: "hashed",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockedUser);
    vi.mocked(compare).mockResolvedValueOnce(true);
    const user = await verifyUserPassword("a@test.com", "123456");
    expect(user?.id).toBe("u1");
  });

  it("returns null for wrong password", async () => {
    const mockedUser = {
      id: "u1",
      email: "a@test.com",
      passwordHash: "hashed",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockedUser);
    vi.mocked(compare).mockResolvedValueOnce(false);
    const user = await verifyUserPassword("a@test.com", "bad");
    expect(user).toBeNull();
  });
});
