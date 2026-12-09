import type { Metadata } from "next";
import { StatusPage } from "@/components/layout/status-page";

export const metadata: Metadata = {
  title: "403 — Akses Ditolak",
  robots: { index: false, follow: false },
};

export default function ForbiddenPage() {
  return (
    <StatusPage
      fullScreen
      code="403"
      tone="danger"
      icon="forbidden"
      title="Akses Ditolak"
      description="Anda sudah masuk, namun peran akun Anda tidak memiliki izin untuk mengakses halaman ini."
      primaryAction={{ label: "Kembali ke Dashboard", href: "/dashboard" }}
      secondaryAction={{ label: "Menu Utama", href: "/menu" }}
    />
  );
}
