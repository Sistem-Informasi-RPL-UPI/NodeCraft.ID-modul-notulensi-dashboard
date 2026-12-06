import type { Role } from "@prisma/client";
import { db } from "@/lib/db";

const SAFE_SELECT = {
  id: true,
  nip: true,
  nama_lengkap: true,
  pangkat_golongan: true,
  jabatan: true,
  email: true,
  role: true,
} as const;

export interface UserRow {
  id: string;
  nip: string;
  nama_lengkap: string;
  pangkat_golongan: string | null;
  jabatan: string | null;
  email: string;
  role: Role;
}

export interface UserWriteData {
  nip?: string;
  nama_lengkap?: string;
  pangkat_golongan?: string | null;
  jabatan?: string | null;
  email?: string;
  role?: Role;
  password?: string;
}

export function listUsers(): Promise<UserRow[]> {
  return db.users.findMany({
    select: SAFE_SELECT,
    orderBy: { nama_lengkap: "asc" },
  });
}

export function findUserRowById(id: string): Promise<UserRow | null> {
  return db.users.findUnique({ where: { id }, select: SAFE_SELECT });
}

export function findUserConflicts(
  nip: string | undefined,
  email: string | undefined,
  excludeId?: string,
): Promise<{ nip: string; email: string }[]> {
  const or = [
    ...(nip ? [{ nip }] : []),
    ...(email ? [{ email }] : []),
  ];
  if (or.length === 0) return Promise.resolve([]);
  return db.users.findMany({
    where: { OR: or, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
    select: { nip: true, email: true },
  });
}

export function createUserRow(
  data: Required<Pick<UserWriteData, "nip" | "nama_lengkap" | "email" | "role" | "password">> &
    Pick<UserWriteData, "pangkat_golongan" | "jabatan">,
): Promise<UserRow> {
  return db.users.create({ data, select: SAFE_SELECT });
}

export function updateUserRow(id: string, data: UserWriteData): Promise<UserRow> {
  return db.users.update({ where: { id }, data, select: SAFE_SELECT });
}

export async function deleteUserRow(id: string): Promise<void> {
  await db.users.delete({ where: { id } });
}
