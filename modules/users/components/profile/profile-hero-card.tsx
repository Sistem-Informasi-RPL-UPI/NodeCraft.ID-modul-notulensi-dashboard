"use client";

import { useRouter } from "next/navigation";
import { ArrowUpRight, BadgeCheck, Info, Users } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { ROLE_METADATA, USER_ADMIN_ROLES } from "@/config/roles";
import { getInitials } from "@/lib/utils";
import type { UserAdminItem } from "../../types";

export interface ProfileHeroCardProps {
  user: UserAdminItem;
}

export function ProfileHeroCard({ user }: ProfileHeroCardProps) {
  const router = useRouter();
  const initials = getInitials(user.namaLengkap);
  const roleMeta = ROLE_METADATA[user.role];
  const isUserAdmin = (USER_ADMIN_ROLES as readonly string[]).includes(
    user.role,
  );

  return (
    <Card className="p-5 sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 sm:gap-5 min-w-0">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-xl sm:text-2xl font-bold text-on-secondary shadow-xs select-none"
          >
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-[12px] font-semibold text-brand">
                <BadgeCheck className="h-3.5 w-3.5" />
                {roleMeta?.label ?? user.role}
              </span>
              <span className="inline-flex items-center rounded-full border border-border-soft bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted">
                Hanya-Baca
              </span>
            </div>
            <h1 className="mt-2 font-heading text-h2 sm:text-h1 font-bold text-ink leading-tight break-words">
              {user.namaLengkap}
            </h1>
            <p className="mt-1 text-body-sm text-ink-muted">
              Program Studi Rekayasa Perangkat Lunak · UPI Kampus Cibiru
            </p>
          </div>
        </div>

        {isUserAdmin && (
          <Button
            variant="primary"
            size="md"
            leftIcon={<Users className="h-4 w-4" />}
            rightIcon={<ArrowUpRight className="h-4 w-4" />}
            onClick={() => router.push("/users")}
            className="shrink-0"
          >
            Kelola Pengguna
          </Button>
        )}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-border-soft/70 bg-surface px-4 py-3.5 text-body-sm text-ink-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
        <p className="leading-relaxed">
          Data kepegawaian di halaman ini otomatis digunakan pada dokumen cetak
          resmi (
          <span className="font-medium text-ink">
            Rencana &amp; Evaluasi SKP, Undangan, serta Daftar Hadir Rapat
          </span>
          ). Untuk perubahan identitas, pangkat/jabatan, atau pengaturan ulang
          kata sandi, silakan hubungi{" "}
          <span className="font-medium text-ink">Administrator Prodi</span>.
        </p>
      </div>
    </Card>
  );
}
