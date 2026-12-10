import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import DashboardError from "@/app/(dashboard)/error";
import RootError from "@/app/error";
import ForbiddenPage from "@/app/forbidden";
import NotFoundPage from "@/app/not-found";
import UnauthorizedPage from "@/app/unauthorized";
import { StatusPage } from "../status-page";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

describe("StatusPage & Halaman Error/Status Next.js 16.4", () => {
  beforeEach(() => {
    mockPush.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  describe("Komponen StatusPage", () => {
    it("merender kode HTTP, judul, deskripsi, digest, dan tone warna valid", () => {
      render(
        <StatusPage
          code="500"
          tone="danger"
          icon="error"
          title="Gangguan Server"
          description="Terjadi kesalahan tak terduga."
          digest="ERR-DIGEST-123"
        />,
      );

      const badge = screen.getByText("HTTP 500");
      expect(badge).toBeInTheDocument();
      expect(badge.className).toContain("bg-danger-bg");
      expect(screen.getByText("Gangguan Server")).toBeInTheDocument();
      expect(
        screen.getByText("Kode referensi: ERR-DIGEST-123"),
      ).toBeInTheDocument();
    });

    it("tidak merender blok digest jika prop digest tidak diberikan", () => {
      render(
        <StatusPage
          code="401"
          tone="warning"
          icon="unauthorized"
          title="Autentikasi Diperlukan"
          description="Silakan login terlebih dahulu."
        />,
      );

      const badge = screen.getByText("HTTP 401");
      expect(badge.className).toContain("bg-warning-bg");
      expect(screen.queryByText(/Kode referensi:/i)).not.toBeInTheDocument();
    });

    it("menjalankan onClick untuk aksi callback dan router.push untuk aksi href", async () => {
      const user = userEvent.setup();
      const onRetry = vi.fn();

      render(
        <StatusPage
          code="500"
          tone="danger"
          icon="error"
          title="Error"
          description="Deskripsi error"
          primaryAction={{ label: "Coba Lagi", onClick: onRetry }}
          secondaryAction={{ label: "Ke Dashboard", href: "/dashboard" }}
        />,
      );

      await user.click(screen.getByRole("button", { name: "Coba Lagi" }));
      expect(onRetry).toHaveBeenCalledTimes(1);

      await user.click(screen.getByRole("button", { name: "Ke Dashboard" }));
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  describe("Halaman Konvensi Next.js (404, 401, 403, 500)", () => {
    it("merender app/not-found.tsx (HTTP 404) dengan navigasi ke Dashboard & Menu Utama", async () => {
      const user = userEvent.setup();
      render(<NotFoundPage />);

      expect(screen.getByText("HTTP 404")).toBeInTheDocument();
      expect(screen.getByText("Halaman Tidak Ditemukan")).toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: "Kembali ke Dashboard" }),
      );
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });

    it("merender app/unauthorized.tsx (HTTP 401) dengan navigasi ke /login", async () => {
      const user = userEvent.setup();
      render(<UnauthorizedPage />);

      expect(screen.getByText("HTTP 401")).toBeInTheDocument();
      expect(screen.getByText("Autentikasi Diperlukan")).toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: "Masuk ke Sistem" }),
      );
      expect(mockPush).toHaveBeenCalledWith("/login");
    });

    it("merender app/forbidden.tsx (HTTP 403) dengan navigasi ke /menu", async () => {
      const user = userEvent.setup();
      render(<ForbiddenPage />);

      expect(screen.getByText("HTTP 403")).toBeInTheDocument();
      expect(screen.getByText("Akses Ditolak")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Menu Utama" }));
      expect(mockPush).toHaveBeenCalledWith("/menu");
    });

    it("merender app/error.tsx dan memanggil retry() saat klik Coba Lagi", async () => {
      const user = userEvent.setup();
      const retry = vi.fn();
      const err = Object.assign(new Error("Boom"), { digest: "ROOT-500" });

      render(<RootError error={err} retry={retry} />);

      expect(screen.getByText("HTTP 500")).toBeInTheDocument();
      expect(screen.getByText("Kode referensi: ROOT-500")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Coba Lagi" }));
      expect(retry).toHaveBeenCalledTimes(1);
    });

    it("merender app/(dashboard)/error.tsx dan memanggil retry() saat klik Coba Lagi", async () => {
      const user = userEvent.setup();
      const retry = vi.fn();
      const err = Object.assign(new Error("Dashboard crash"), {
        digest: "DASH-500",
      });

      render(<DashboardError error={err} retry={retry} />);

      expect(screen.getByText("HTTP 500")).toBeInTheDocument();
      expect(screen.getByText("Kode referensi: DASH-500")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Coba Lagi" }));
      expect(retry).toHaveBeenCalledTimes(1);
    });
  });
});
