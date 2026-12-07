import type { Metadata } from "next";
import { StatusPage } from "@/components/layout/status-page";

export const metadata: Metadata = {
  title: "401 — Sesi Tidak Valid",
  robots: { index: false, follow: false },
};

export default function UnauthorizedPage() {
  return (
    <StatusPage
      fullScreen
      code="401"
      tone="warning"
      icon="unauthorized"
      title="Autentikasi Diperlukan"
      description="Sesi Anda telah berakhir atau Anda belum masuk ke sistem. Silakan masuk terlebih dahulu untuk mengakses halaman ini."
      primaryAction={{ label: "Masuk ke Sistem", href: "/login" }}
      secondaryAction={{ label: "Ke Beranda", href: "/" }}
    />
  );
}
