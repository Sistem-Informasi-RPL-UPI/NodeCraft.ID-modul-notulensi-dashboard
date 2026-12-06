import type { UserRole } from "@/config/roles";

export interface UserAdminItem {
  id: string;
  nip: string;
  namaLengkap: string;
  email: string;
  role: UserRole;
  pangkatGolongan: string | null;
  jabatan: string | null;
}
