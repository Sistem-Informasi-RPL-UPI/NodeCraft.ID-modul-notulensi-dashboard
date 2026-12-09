"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/layout/status-page";

export default function RootError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("[RootError]", error);
  }, [error]);

  return (
    <StatusPage
      fullScreen
      code="500"
      tone="danger"
      icon="error"
      title="Terjadi Kesalahan Sistem"
      description="Maaf, sistem mengalami gangguan yang tidak terduga saat memproses permintaan Anda."
      digest={error.digest}
      primaryAction={{ label: "Coba Lagi", onClick: () => retry() }}
      secondaryAction={{ label: "Menu Utama", href: "/menu" }}
    />
  );
}
