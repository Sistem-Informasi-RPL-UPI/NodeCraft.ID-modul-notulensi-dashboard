"use client";

import { CheckCircle2, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/layout";
import { Button, Card, alertToast } from "@/components/ui";
import { getErrorMessage } from "@/lib/http";
import { useLogout } from "../hooks/use-auth";

export function LogoutCard() {
  const router = useRouter();
  const { mutateAsync } = useLogout();
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    mutateAsync()
      .then(() => {
        if (!active) return;
        setDone(true);
        alertToast.success("Anda berhasil keluar.");
      })
      .catch((err) => {
        if (!active) return;
        setFailed(true);
        alertToast.error(getErrorMessage(err, "Gagal keluar. Silakan coba lagi."));
      });
    return () => {
      active = false;
    };
  }, [mutateAsync]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-6">
      <Card className="max-w-md w-full p-8 text-center space-y-5">
        <div className="mx-auto flex justify-center">
          <BrandLogo />
        </div>

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-bg text-success-ink">
          <CheckCircle2 className="h-6 w-6" />
        </div>

        <div className="space-y-1.5">
          <h1 className="font-heading text-h5 font-bold text-ink">
            {failed
              ? "Gagal Keluar"
              : done
                ? "Anda Telah Keluar"
                : "Mengakhiri Sesi..."}
          </h1>
          <p className="text-body-sm text-ink-muted">
            {failed
              ? "Sesi Anda masih aktif. Periksa koneksi lalu muat ulang halaman ini."
              : done
                ? "Sesi login Anda pada Sistem Informasi RPL telah dihapus dengan aman."
                : "Mohon tunggu sebentar."}
          </p>
        </div>

        <div className="pt-2 flex flex-col gap-2">
          <Button
            variant="primary"
            fullWidth
            leftIcon={<LogIn className="h-4 w-4" />}
            onClick={() => {
              router.push("/login");
              router.refresh();
            }}
          >
            Kembali ke Halaman Login
          </Button>
          <Link
            href="/"
            className="text-body-sm font-medium text-ink-muted hover:text-primary py-1"
          >
            Ke Beranda Utama
          </Link>
        </div>
      </Card>
    </div>
  );
}
