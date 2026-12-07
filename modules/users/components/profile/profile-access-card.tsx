"use client";

import Link from "next/link";
import { ArrowUpRight, Check, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui";
import { getNavigationForRole } from "@/config/navigation";
import { ROLE_METADATA, type UserRole } from "@/config/roles";

export interface ProfileAccessCardProps {
  role: UserRole;
}

const ROLE_CAPABILITIES: Record<UserRole, readonly string[]> = {
  Kaprodi: [
    "Mengelola Master Target & Indikator Kinerja (IKU, IKK, IKF, IKP)",
    "Menugaskan, memverifikasi bukti, dan mengevaluasi SKP dosen",
    "Membuat agenda rapat, undangan, notulensi, dan mengunduh arsip UANG",
  ],
  Dosen: [
    "Melihat dan mengerjakan tiket penugasan SKP pribadi",
    "Mengunggah bukti capaian serta mengunduh dokumen Rencana & Evaluasi SKP",
    "Mengisi presensi rapat dan mengakses arsip dokumentasi prodi",
  ],
  Admin: [
    "Mengelola Master Target, penugasan tiket, dan verifikasi capaian",
    "Mengelola agenda rapat, daftar hadir, notulensi, dan arsip UANG",
    "Mengelola akun pengguna dan peran akses sistem",
  ],
  Staff_Kaprodi: [
    "Mendukung pengelolaan Master Target dan penugasan tiket SKP",
    "Membantu administrasi agenda rapat, presensi, notulensi, dan arsip",
    "Mengunduh dokumen operasional rapat dan rekap kinerja prodi",
  ],
  Mahasiswa: ["Mengakses layanan akademik sesuai modul SSO yang tersedia"],
  Admin_SSO: [
    "Mengelola pendaftaran modul dan klien integrasi SSO",
    "Mengelola akun pengguna dan peran akses sistem",
  ],
};

export function ProfileAccessCard({ role }: ProfileAccessCardProps) {
  const roleMeta = ROLE_METADATA[role];
  const navItems = getNavigationForRole(role);
  const capabilities = ROLE_CAPABILITIES[role] ?? [];

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-brand">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-heading text-h3 font-bold text-ink">
            Hak Akses &amp; Modul Aktif
          </h2>
          <p className="text-[12px] text-ink-muted">
            Peran:{" "}
            <span className="font-semibold text-ink">
              {roleMeta?.label ?? role}
            </span>
          </p>
        </div>
      </div>

      {capabilities.length > 0 && (
        <ul className="mt-4 space-y-2.5">
          {capabilities.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-body-sm text-ink-muted"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-bg text-success-ink">
                <Check className="h-3 w-3" />
              </span>
              <span className="leading-snug">{item}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 border-t border-border-soft pt-4">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">
          Akses Cepat Modul
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface px-3 py-1.5 text-[12px] font-semibold text-ink hover:border-brand/40 hover:bg-primary-50 hover:text-brand transition-colors"
            >
              {item.label}
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
            </Link>
          ))}
        </div>
      </div>
    </Card>
  );
}
