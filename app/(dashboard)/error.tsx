"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/layout/status-page";

export default function DashboardError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("[DashboardError]", error);
  }, [error]);

  return (
    <StatusPage
      code="500"
      tone="danger"
      icon="error"
      title="Terjadi Gangguan pada Halaman"
      description="Sistem mengalami kendala saat memuat halaman ini. Anda dapat mencoba memuat ulang atau berpindah ke menu lain."
      digest={error.digest}
      primaryAction={{ label: "Coba Lagi", onClick: () => retry() }}
      secondaryAction={{ label: "Kembali ke Dashboard", href: "/dashboard" }}
    />
  );
}
