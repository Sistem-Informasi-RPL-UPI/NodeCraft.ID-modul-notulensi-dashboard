import { z } from "zod";
import { ROLES, type UserRole } from "@/config/roles";

const roleEnum = z.enum(ROLES as unknown as [UserRole, ...UserRole[]]);

const optionalText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} maksimal ${max} karakter.`)
    .nullable()
    .optional()
    // undefined (field tidak dikirim) dibedakan dari "" (kosongkan field).
    .transform((v) => (v === undefined ? undefined : v && v.length > 0 ? v : null));

// bcrypt hanya memakai 72 byte pertama, jadi batasi di sana.
const passwordSchema = z
  .string()
  .min(8, "Kata sandi minimal 8 karakter.")
  .max(72, "Kata sandi maksimal 72 karakter.");

const fields = {
  nip: z
    .string()
    .trim()
    .min(3, "NIP minimal 3 karakter.")
    .max(50, "NIP maksimal 50 karakter."),
  namaLengkap: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(150, "Nama maksimal 150 karakter."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format email tidak valid.")
    .max(150, "Email maksimal 150 karakter."),
  role: roleEnum,
};

export const createUserSchema = z.object({
  ...fields,
  pangkatGolongan: optionalText("Pangkat/golongan", 100),
  jabatan: optionalText("Jabatan", 150),
  password: passwordSchema,
});

export const updateUserSchema = z.object({
  nip: fields.nip.optional(),
  namaLengkap: fields.namaLengkap.optional(),
  email: fields.email.optional(),
  role: fields.role.optional(),
  pangkatGolongan: optionalText("Pangkat/golongan", 100),
  jabatan: optionalText("Jabatan", 150),
  // String kosong = tidak mengganti kata sandi.
  password: passwordSchema.optional().or(z.literal("").transform(() => undefined)),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
