import type { UserAdminItem } from "../types";
import { ProfileAccessCard } from "./profile/profile-access-card";
import { ProfileHeroCard } from "./profile/profile-hero-card";
import { ProfileInfoCard } from "./profile/profile-info-card";
import { ProfileSessionCard } from "./profile/profile-session-card";

export interface UserProfileViewProps {
  user: UserAdminItem;
}

export function UserProfileView({ user }: UserProfileViewProps) {
  const currentYear = new Date().getFullYear();

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex items-start justify-between gap-3 sm:items-center">
        <div className="min-w-0">
          <h1 className="font-heading text-h5 sm:text-h4 font-bold text-ink leading-tight">
            Profil Saya
          </h1>
          <p className="mt-1 text-body-sm text-ink-muted">
            Data kepegawaian, hak akses, dan preferensi akun Anda
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-full border border-border-soft/80 bg-card px-3.5 py-1.5 text-[12px] sm:text-body-sm font-bold text-brand shadow-xs">
          Tahun {currentYear}
        </span>
      </div>

      {/* Hero Identitas */}
      <ProfileHeroCard user={user} />

      {/* Konten Utama 2 Kolom (items-start agar kartu kiri tidak menyisakan ruang kosong) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <ProfileInfoCard user={user} />

        <div className="space-y-6 lg:col-span-5">
          <ProfileAccessCard role={user.role} />
          <ProfileSessionCard />
        </div>
      </div>
    </div>
  );
}
