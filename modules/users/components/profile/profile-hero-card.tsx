"use client";

import { useRouter } from "next/navigation";
import { ArrowUpRight, BadgeCheck, Users } from "lucide-react";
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
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col items-center text-center gap-3.5 sm:flex-row sm:items-center sm:text-left sm:gap-5 min-w-0">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-xl font-bold text-on-secondary select-none"
          >
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start sm:gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-2.5 py-0.5 text-[12px] font-semibold text-brand">
                <BadgeCheck className="h-3.5 w-3.5" />
                {roleMeta?.label ?? user.role}
              </span>
              <span className="inline-flex items-center rounded-full border border-border-soft bg-surface px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
                Hanya-Baca
              </span>
            </div>
            <h2 className="mt-2 sm:mt-1.5 font-heading text-base sm:text-h6 font-bold text-ink leading-snug break-words">
              {user.namaLengkap}
            </h2>
            <p className="mt-0.5 text-body-sm text-ink-muted">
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
            className="w-full sm:w-auto shrink-0"
          >
            Kelola Pengguna
          </Button>
        )}
      </div>
    </Card>
  );
}
