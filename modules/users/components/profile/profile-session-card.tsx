"use client";

import { useRouter } from "next/navigation";
import { ExternalLink, LayoutGrid, LogOut, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { LogoutConfirmModal } from "@/components/layout/logout-confirm-modal";
import { useTheme } from "@/components/layout/theme-toggle";
import { Button, Card } from "@/components/ui";
import { cn } from "@/lib/utils";

export function ProfileSessionCard() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [logoutOpen, setLogoutOpen] = useState(false);

  return (
    <>
      <Card className="p-5 sm:p-6">
        <h2 className="font-heading text-h3 font-bold text-ink">
          Preferensi &amp; Sesi
        </h2>
        <p className="mt-1 text-body-sm text-ink-muted">
          Pengaturan tampilan lokal browser dan navigasi portal akun Anda.
        </p>

        {/* Segmented Control Tema (kontrol toggle khusus, bukan action button standar) */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-border-soft/70 bg-surface p-3.5">
          <div>
            <p className="text-body-sm font-semibold text-ink">Tema Tampilan</p>
            <p className="text-[12px] text-ink-muted">
              Tersimpan di perangkat ini saja
            </p>
          </div>
          <div
            role="group"
            aria-label="Pilih tema tampilan"
            className="inline-flex rounded-full border border-border-soft bg-card p-1"
          >
            <button
              type="button"
              onClick={() => setTheme("light")}
              aria-pressed={theme === "light"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer",
                theme === "light"
                  ? "bg-primary text-white shadow-xs"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              <Sun className="h-3.5 w-3.5" />
              Terang
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              aria-pressed={theme === "dark"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer",
                theme === "dark"
                  ? "bg-primary text-white shadow-xs"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              <Moon className="h-3.5 w-3.5" />
              Gelap
            </button>
          </div>
        </div>

        {/* Aksi Sesi memakai Button standar dari components/ui */}
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <Button
            variant="outline"
            size="md"
            leftIcon={<LayoutGrid className="h-4 w-4" />}
            rightIcon={<ExternalLink className="h-3.5 w-3.5 opacity-70" />}
            onClick={() => router.push("/menu")}
            className="flex-1 text-body-sm"
          >
            Portal Menu Utama
          </Button>
          <Button
            variant="danger"
            size="md"
            leftIcon={<LogOut className="h-4 w-4" />}
            onClick={() => setLogoutOpen(true)}
            className="text-body-sm"
          >
            Keluar
          </Button>
        </div>
      </Card>

      <LogoutConfirmModal
        isOpen={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={() => {
          setLogoutOpen(false);
          router.push("/logout");
        }}
      />
    </>
  );
}
