"use client";

import {
  Award,
  Briefcase,
  Building2,
  Check,
  Copy,
  IdCard,
  Info,
  Mail,
  User,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button, Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { UserAdminItem } from "../../types";

export interface ProfileInfoCardProps {
  user: UserAdminItem;
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API tidak tersedia di konteks tertentu.
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleCopy}
      title={`Salin ${label}`}
      aria-label={`Salin ${label}`}
      leftIcon={
        copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />
      }
      className={cn(
        "h-7 shrink-0 gap-1 px-2.5 text-[11px] font-semibold",
        copied
          ? "bg-success-bg text-success-ink hover:bg-success-bg hover:text-success-ink"
          : "border border-border-soft/80 bg-card text-ink-muted shadow-2xs",
      )}
    >
      {copied ? "Tersalin" : "Salin"}
    </Button>
  );
}

interface InfoFieldProps {
  icon: ReactNode;
  label: string;
  value: string | null | undefined;
  copyable?: boolean;
  fullWidth?: boolean;
}

function InfoField({
  icon,
  label,
  value,
  copyable = false,
  fullWidth = false,
}: InfoFieldProps) {
  const hasValue = Boolean(value && value.trim().length > 0);
  const displayValue = hasValue ? value!.trim() : "Belum diisi";

  return (
    <div
      className={cn(
        "rounded-2xl bg-surface px-4 py-3.5",
        fullWidth && "sm:col-span-2",
      )}
    >
      <div className="flex items-center justify-between gap-2 min-h-[28px]">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-muted">
          <span className="text-brand/75">{icon}</span>
          {label}
        </span>
        {copyable && hasValue && (
          <CopyButton value={displayValue} label={label} />
        )}
      </div>
      <p
        className={cn(
          "mt-1 text-sm sm:text-[15px] font-semibold break-words leading-snug",
          hasValue ? "text-ink" : "italic font-normal text-ink-muted",
        )}
      >
        {displayValue}
      </p>
    </div>
  );
}

export function ProfileInfoCard({ user }: ProfileInfoCardProps) {
  return (
    <Card className="p-5 sm:p-6 lg:col-span-7">
      <div className="mb-4">
        <h2 className="font-heading text-base sm:text-h6 font-bold text-ink">
          Data Kepegawaian &amp; Akun
        </h2>
        <p className="mt-0.5 text-body-sm text-ink-muted">
          Informasi resmi yang tersimpan pada sistem SACIBIRU RPL.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <InfoField
          icon={<User className="h-3.5 w-3.5" />}
          label="Nama lengkap & gelar"
          value={user.namaLengkap}
          fullWidth
        />
        <InfoField
          icon={<IdCard className="h-3.5 w-3.5" />}
          label="NIP / ID Pegawai"
          value={user.nip}
          copyable
        />
        <InfoField
          icon={<Mail className="h-3.5 w-3.5" />}
          label="Email institusi"
          value={user.email}
          copyable
        />
        <InfoField
          icon={<Briefcase className="h-3.5 w-3.5" />}
          label="Jabatan"
          value={user.jabatan}
        />
        <InfoField
          icon={<Award className="h-3.5 w-3.5" />}
          label="Pangkat / golongan ruang"
          value={user.pangkatGolongan}
        />
        <InfoField
          icon={<Building2 className="h-3.5 w-3.5" />}
          label="Unit kerja"
          value="Prodi Rekayasa Perangkat Lunak — UPI Kampus Cibiru"
          fullWidth
        />
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-2xl bg-primary-50/75 px-4 py-3.5 text-body-sm text-ink-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
        <p className="leading-relaxed">
          Data ini otomatis dipakai pada dokumen cetak resmi (
          <span className="font-semibold text-ink">
            Rencana &amp; Evaluasi SKP, Undangan, serta Daftar Hadir Rapat
          </span>
          ). Untuk perubahan identitas, pangkat/jabatan, atau reset kata sandi,
          hubungi <span className="font-semibold text-ink">Administrator Prodi</span>.
        </p>
      </div>
    </Card>
  );
}
