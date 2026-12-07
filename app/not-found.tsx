import type { Metadata } from "next";
import { StatusPage } from "@/components/layout/status-page";

export const metadata: Metadata = {
  title: "404 — Halaman Tidak Ditemukan",
  robots: { index: false, follow: false },
};

export default function NotFoundPage() {
  return (
    <StatusPage
      fullScreen
      code="404"
      tone="brand"
      icon="not-found"
      title="Halaman Tidak Ditemukan"
      description="Halaman atau data yang Anda cari tidak tersedia, telah dipindahkan, atau ID yang diminta tidak valid."
      primaryAction={{ label: "Kembali ke Dashboard", href: "/dashboard" }}
      secondaryAction={{ label: "Menu Utama", href: "/menu" }}
    />
  );
}
