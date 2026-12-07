"use client";

import Link from "next/link";
import {
  BookOpenCheck,
  Calendar,
  Check,
  LayoutGrid,
  Target,
  Ticket,
} from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui";
import {
  getNavigationForRole,
  type NavIconName,
} from "@/config/navigation";
import { ROLE_METADATA, type UserRole } from "@/config/roles";

export interface ProfileAccessCardProps {
  role: UserRole;
}

const MODULE_ICON_MAP: Record<NavIconName, ReactNode> = {
  dashboard: <LayoutGrid className="h-4.5 w-4.5" />,
  target: <Target className="h-4.5 w-4.5" />,
  tiket: <Ticket className="h-4.5 w-4.5" />,
  arsip: <BookOpenCheck className="h-4.5 w-4.5" />,
  rapat: <Calendar className="h-4.5 w-4.5" />,
};

const ROLE_CAPABILITIES: Record<UserRole, readonly string[]> = {
  Kaprodi: [
    "Mengelola Master Target & Indikator Kinerja (IKU, IKK, IKF, IKP)",
    "Menugaskan, memverifikasi bukti, dan mengevaluasi SKP dosen",
    "Membuat agenda rapat, undangan, notulensi, dan mengunggah arsip UANG",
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

  const dashboardItem = navItems.find((item) => item.id === "dashboard");
  const secondaryItems = navItems.filter((item) => item.id !== "dashboard");

  return (
    <Card className="p-5 sm:p-6">
      <div>
        <h2 className="font-heading text-base sm:text-h6 font-bold text-ink">
          Hak Akses &amp; Modul Aktif
        </h2>
        <p className="mt-0.5 text-body-sm text-ink-muted">
          Peran:{" "}
          <span className="font-semibold text-ink">
            {roleMeta?.label ?? role}
          </span>
        </p>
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

      <div className="mt-5 border-t border-border-soft/80 pt-4">
        <p className="text-body-sm font-bold text-ink">Akses cepat modul</p>

        {dashboardItem && (
          <Link
            href={dashboardItem.href}
            className="mt-3 flex items-center gap-3.5 rounded-2xl bg-primary px-4 py-3.5 text-white shadow-xs hover:bg-primary-700 transition-colors"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
              {MODULE_ICON_MAP[dashboardItem.icon]}
            </span>
            <div className="min-w-0">
              <p className="font-heading text-sm sm:text-[15px] font-bold leading-tight">
                {dashboardItem.label}
              </p>
              <p className="mt-0.5 text-[12px] text-white/80 truncate">
                {role === "Dosen" ? "Ringkasan SKP Pribadi" : "Ringkasan SKP Prodi"}
              </p>
            </div>
          </Link>
        )}

        {secondaryItems.length > 0 && (
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            {secondaryItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="flex items-center gap-2.5 rounded-2xl bg-surface px-3.5 py-3 text-[13px] font-semibold text-ink hover:bg-primary-50 hover:text-brand transition-colors"
              >
                <span className="shrink-0 text-brand">
                  {MODULE_ICON_MAP[item.icon]}
                </span>
                <span className="leading-tight break-words">{item.label}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
