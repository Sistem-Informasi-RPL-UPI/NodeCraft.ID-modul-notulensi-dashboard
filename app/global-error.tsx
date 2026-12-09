"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/layout/status-page";
import "./globals.css";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("[GlobalError]", error);
  }, [error]);

  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-surface text-ink font-sans">
        <StatusPage
          fullScreen
          code="500"
          tone="danger"
          icon="error"
          title="Kesalahan Kritis Aplikasi"
          description="Terjadi gangguan pada root aplikasi. Silakan muat ulang halaman atau kembali ke beranda."
          digest={error.digest}
          primaryAction={{ label: "Muat Ulang", onClick: () => retry() }}
          secondaryAction={{ label: "Ke Beranda", href: "/" }}
        />
      </body>
    </html>
  );
}
