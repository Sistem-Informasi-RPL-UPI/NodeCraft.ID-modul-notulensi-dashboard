import bcrypt from "bcryptjs";
import type { UserRole } from "@/config/roles";
import { AppError } from "@/lib/http";
import type { CreateUserInput, UpdateUserInput } from "../schemas/user.schema";
import type { UserAdminItem } from "../types";
import {
  createUserRow,
  deleteUserRow,
  findUserConflicts,
  findUserRowById,
  listUsers,
  updateUserRow,
  type UserRow,
} from "./users.repository";

export interface UsersAdminDeps {
  listUsers: typeof listUsers;
  findUserRowById: typeof findUserRowById;
  findUserConflicts: typeof findUserConflicts;
  createUserRow: typeof createUserRow;
  updateUserRow: typeof updateUserRow;
  deleteUserRow: typeof deleteUserRow;
  hashPassword: (plain: string) => Promise<string>;
}

const defaultDeps: UsersAdminDeps = {
  listUsers,
  findUserRowById,
  findUserConflicts,
  createUserRow,
  updateUserRow,
  deleteUserRow,
  hashPassword: (plain) => bcrypt.hash(plain, 10),
};

function toItem(row: UserRow): UserAdminItem {
  return {
    id: row.id,
    nip: row.nip,
    namaLengkap: row.nama_lengkap,
    email: row.email,
    role: row.role as UserRole,
    pangkatGolongan: row.pangkat_golongan,
    jabatan: row.jabatan,
  };
}

async function assertNoConflict(
  deps: UsersAdminDeps,
  nip: string | undefined,
  email: string | undefined,
  excludeId?: string,
) {
  const found = await deps.findUserConflicts(nip, email, excludeId);
  const fields: Record<string, string> = {};
  if (nip && found.some((u) => u.nip === nip)) fields.nip = "NIP/NIM sudah terdaftar.";
  if (email && found.some((u) => u.email === email))
    fields.email = "Email sudah terdaftar.";
  if (Object.keys(fields).length > 0) {
    throw new AppError("CONFLICT", "NIP/NIM atau email sudah digunakan.", 409, fields);
  }
}

export async function listUsersAdmin(
  deps: UsersAdminDeps = defaultDeps,
): Promise<UserAdminItem[]> {
  return (await deps.listUsers()).map(toItem);
}

/**
 * Mengambil data profil terbaru user yang sedang login (read-only, tanpa password).
 */
export async function getUserProfileById(
  id: string,
  deps: Pick<UsersAdminDeps, "findUserRowById"> = defaultDeps,
): Promise<UserAdminItem | null> {
  const row = await deps.findUserRowById(id);
  return row ? toItem(row) : null;
}

export async function createUserAdmin(
  input: CreateUserInput,
  deps: UsersAdminDeps = defaultDeps,
): Promise<UserAdminItem> {
  await assertNoConflict(deps, input.nip, input.email);
  const created = await deps.createUserRow({
    nip: input.nip,
    nama_lengkap: input.namaLengkap,
    email: input.email,
    role: input.role,
    pangkat_golongan: input.pangkatGolongan,
    jabatan: input.jabatan,
    password: await deps.hashPassword(input.password),
  });
  return toItem(created);
}

export async function updateUserAdmin(
  id: string,
  input: UpdateUserInput,
  actorId: string,
  deps: UsersAdminDeps = defaultDeps,
): Promise<UserAdminItem> {
  const existing = await deps.findUserRowById(id);
  if (!existing) throw new AppError("NOT_FOUND", "User tidak ditemukan.", 404);

  // Cegah admin mengunci dirinya sendiri keluar dari modul ini.
  if (id === actorId && input.role && input.role !== existing.role) {
    throw new AppError(
      "BAD_REQUEST",
      "Anda tidak dapat mengubah role akun Anda sendiri.",
      400,
      { role: "Role akun sendiri tidak dapat diubah." },
    );
  }

  await assertNoConflict(
    deps,
    input.nip !== existing.nip ? input.nip : undefined,
    input.email !== existing.email ? input.email : undefined,
    id,
  );

  const updated = await deps.updateUserRow(id, {
    nip: input.nip,
    nama_lengkap: input.namaLengkap,
    email: input.email,
    role: input.role,
    pangkat_golongan: input.pangkatGolongan,
    jabatan: input.jabatan,
    password: input.password ? await deps.hashPassword(input.password) : undefined,
  });
  return toItem(updated);
}

export async function deleteUserAdmin(
  id: string,
  actorId: string,
  deps: UsersAdminDeps = defaultDeps,
): Promise<void> {
  if (id === actorId) {
    throw new AppError("BAD_REQUEST", "Anda tidak dapat menghapus akun sendiri.", 400);
  }
  const existing = await deps.findUserRowById(id);
  if (!existing) throw new AppError("NOT_FOUND", "User tidak ditemukan.", 404);

  try {
    await deps.deleteUserRow(id);
  } catch (error) {
    // P2003: user masih direferensikan tiket, rapat, atau notulensi (onDelete: Restrict).
    if ((error as { code?: string } | null)?.code === "P2003") {
      throw new AppError(
        "CONFLICT",
        "User tidak dapat dihapus karena sudah memiliki data tiket, rapat, atau notulensi.",
        409,
      );
    }
    throw error;
  }
}
