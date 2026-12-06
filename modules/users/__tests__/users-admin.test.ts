import { describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/http";
import { createUserSchema, updateUserSchema } from "../schemas/user.schema";
import {
  createUserAdmin,
  deleteUserAdmin,
  updateUserAdmin,
  type UsersAdminDeps,
} from "../server/users.service";

const ROW = {
  id: "u1",
  nip: "111",
  nama_lengkap: "Budi",
  pangkat_golongan: null,
  jabatan: null,
  email: "budi@upi.edu",
  role: "Dosen" as const,
};

function makeDeps(over: Partial<UsersAdminDeps> = {}): UsersAdminDeps {
  return {
    listUsers: vi.fn().mockResolvedValue([ROW]),
    findUserRowById: vi.fn().mockResolvedValue(ROW),
    findUserConflicts: vi.fn().mockResolvedValue([]),
    createUserRow: vi.fn().mockResolvedValue(ROW),
    updateUserRow: vi.fn().mockResolvedValue(ROW),
    deleteUserRow: vi.fn().mockResolvedValue(undefined),
    hashPassword: vi.fn().mockResolvedValue("hashed"),
    ...over,
  };
}

const NEW_USER = createUserSchema.parse({
  nip: "222",
  namaLengkap: "Ani",
  email: "ANI@upi.edu",
  role: "Staff_Kaprodi",
  password: "rahasia123",
});

describe("user schema", () => {
  it("normalizes email and rejects short password / unknown role", () => {
    expect(NEW_USER.email).toBe("ani@upi.edu");
    expect(createUserSchema.safeParse({ ...NEW_USER, password: "short" }).success).toBe(false);
    expect(createUserSchema.safeParse({ ...NEW_USER, role: "Root" }).success).toBe(false);
  });

  it("treats empty password on update as unchanged", () => {
    expect(updateUserSchema.parse({ password: "" }).password).toBeUndefined();
  });
});

describe("users admin service", () => {
  it("hashes the password and never stores plaintext", async () => {
    const deps = makeDeps();
    await createUserAdmin(NEW_USER, deps);
    expect(deps.createUserRow).toHaveBeenCalledWith(
      expect.objectContaining({ password: "hashed", role: "Staff_Kaprodi" }),
    );
  });

  it("rejects duplicate nip/email with 409 and field errors", async () => {
    const deps = makeDeps({
      findUserConflicts: vi.fn().mockResolvedValue([{ nip: "222", email: "x@y.z" }]),
    });
    await expect(createUserAdmin(NEW_USER, deps)).rejects.toMatchObject({
      status: 409,
      fields: { nip: expect.any(String) },
    });
    expect(deps.createUserRow).not.toHaveBeenCalled();
  });

  it("blocks changing own role but allows other edits", async () => {
    const deps = makeDeps();
    await expect(
      updateUserAdmin("u1", updateUserSchema.parse({ role: "Admin" }), "u1", deps),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      updateUserAdmin("u1", updateUserSchema.parse({ namaLengkap: "Budi S" }), "u1", deps),
    ).resolves.toBeTruthy();
  });

  it("blocks self-delete and 404s on unknown user", async () => {
    const deps = makeDeps({ findUserRowById: vi.fn().mockResolvedValue(null) });
    await expect(deleteUserAdmin("u1", "u1", deps)).rejects.toMatchObject({ status: 400 });
    await expect(deleteUserAdmin("zz", "u1", deps)).rejects.toMatchObject({ status: 404 });
  });

  it("maps FK violation on delete to a readable 409", async () => {
    const deps = makeDeps({
      deleteUserRow: vi.fn().mockRejectedValue({ code: "P2003" }),
    });
    const err = await deleteUserAdmin("u1", "admin", deps).catch((e) => e);
    expect(err).toBeInstanceOf(AppError);
    expect(err.status).toBe(409);
  });
});
