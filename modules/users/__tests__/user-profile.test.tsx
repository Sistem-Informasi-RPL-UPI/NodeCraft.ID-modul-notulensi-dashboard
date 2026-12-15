import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { canAccessRoute } from "@/config/roles";
import { isProtectedPath } from "@/proxy";
import { UserProfileView } from "../components/user-profile-view";
import { getUserProfileById } from "../server/users.service";
import type { UserAdminItem } from "../types";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

const KAPRODI_USER: UserAdminItem = {
  id: "u-kaprodi",
  nip: "920190219910328101",
  namaLengkap: "Mochamad Iqbal Ardimansyah, S.T., M.Kom.",
  email: "iqbal@upi.edu",
  role: "Kaprodi",
  pangkatGolongan: "Penata - III/c",
  jabatan: "Ketua Program Studi Rekayasa Perangkat Lunak",
};

const DOSEN_MINIMAL_USER: UserAdminItem = {
  id: "u-dosen",
  nip: "920190219920228201",
  namaLengkap: "Asyifa Imanda Septiana, S.Pd., M.Eng.",
  email: "asyifa@upi.edu",
  role: "Dosen",
  pangkatGolongan: null,
  jabatan: null,
};

const ADMIN_USER: UserAdminItem = {
  id: "u-admin",
  nip: "199501102020121003",
  namaLengkap: "Admin Prodi RPL",
  email: "admin.rpl@upi.edu",
  role: "Admin",
  pangkatGolongan: null,
  jabatan: "Admin Program Studi RPL",
};

describe("Fitur Profil Pengguna (/profil)", () => {
  beforeEach(() => {
    mockPush.mockReset();
    document.documentElement.removeAttribute("data-theme");
    localStorage.clear();
  });

  describe("Service getUserProfileById", () => {
    it("mengembalikan profil terformat tanpa field password", async () => {
      const findUserRowById = vi.fn().mockResolvedValue({
        id: "u-1",
        nip: "920190219910328101",
        nama_lengkap: "Mochamad Iqbal Ardimansyah, S.T., M.Kom.",
        pangkat_golongan: "Penata - III/c",
        jabatan: "Ketua Program Studi RPL",
        email: "iqbal@upi.edu",
        role: "Kaprodi",
      });

      const result = await getUserProfileById("u-1", { findUserRowById });

      expect(findUserRowById).toHaveBeenCalledWith("u-1");
      expect(result).toEqual({
        id: "u-1",
        nip: "920190219910328101",
        namaLengkap: "Mochamad Iqbal Ardimansyah, S.T., M.Kom.",
        pangkatGolongan: "Penata - III/c",
        jabatan: "Ketua Program Studi RPL",
        email: "iqbal@upi.edu",
        role: "Kaprodi",
      });
      expect(result).not.toHaveProperty("password");
    });

    it("mengembalikan null jika user tidak ditemukan di database", async () => {
      const findUserRowById = vi.fn().mockResolvedValue(null);
      const result = await getUserProfileById("tidak-ada", { findUserRowById });
      expect(result).toBeNull();
    });
  });

  describe("RBAC & Proteksi Rute /profil", () => {
    it("melindungi /profil melalui proxy isProtectedPath", () => {
      expect(isProtectedPath("/profil")).toBe(true);
      expect(isProtectedPath("/profil/detail")).toBe(true);
    });

    it("mengizinkan role internal dashboard dan menolak Mahasiswa serta Admin_SSO", () => {
      expect(canAccessRoute("Kaprodi", "/profil")).toBe(true);
      expect(canAccessRoute("Dosen", "/profil")).toBe(true);
      expect(canAccessRoute("Admin", "/profil")).toBe(true);
      expect(canAccessRoute("Staff_Kaprodi", "/profil")).toBe(true);
      expect(canAccessRoute("Mahasiswa", "/profil")).toBe(false);
      expect(canAccessRoute("Admin_SSO", "/profil")).toBe(false);
    });
  });

  describe("Komponen UserProfileView", () => {
    it("merender data kepegawaian lengkap Kaprodi dan seluruh modul cepat tanpa tombol Kelola Pengguna", () => {
      render(<UserProfileView user={KAPRODI_USER} />);

      expect(screen.getByText("Profil Saya")).toBeInTheDocument();
      expect(
        screen.getAllByText(KAPRODI_USER.namaLengkap).length,
      ).toBeGreaterThanOrEqual(2);
      expect(screen.getByText(KAPRODI_USER.nip)).toBeInTheDocument();
      expect(screen.getByText(KAPRODI_USER.email)).toBeInTheDocument();
      expect(screen.getByText(KAPRODI_USER.jabatan!)).toBeInTheDocument();
      expect(
        screen.getByText(KAPRODI_USER.pangkatGolongan!),
      ).toBeInTheDocument();

      // Kaprodi bukan USER_ADMIN_ROLES -> tombol Kelola Pengguna tidak tampil
      expect(
        screen.queryByRole("button", { name: /Kelola Pengguna/i }),
      ).not.toBeInTheDocument();

      // Akses cepat modul lengkap untuk Kaprodi
      expect(screen.getByText("Dashboard Kinerja")).toBeInTheDocument();
      expect(screen.getByText("Master Target")).toBeInTheDocument();
      expect(screen.getByText("Tiket Penugasan")).toBeInTheDocument();
    });

    it("menampilkan fallback 'Belum diisi' untuk field opsional null dan menyembunyikan Master Target bagi Dosen", () => {
      render(<UserProfileView user={DOSEN_MINIMAL_USER} />);

      expect(screen.getAllByText("Belum diisi")).toHaveLength(2);
      expect(screen.getByText("Ringkasan SKP Pribadi")).toBeInTheDocument();
      expect(screen.queryByText("Master Target")).not.toBeInTheDocument();
      expect(screen.getByText("Tiket Penugasan")).toBeInTheDocument();
    });

    it("menampilkan tombol Kelola Pengguna khusus Admin dan menavigasi ke /users", async () => {
      const user = userEvent.setup();
      render(<UserProfileView user={ADMIN_USER} />);

      const manageBtn = screen.getByRole("button", {
        name: /Kelola Pengguna/i,
      });
      await user.click(manageBtn);

      expect(mockPush).toHaveBeenCalledWith("/users");
    });

    it("menyalin NIP ke clipboard saat tombol Salin diklik", async () => {
      const user = userEvent.setup();
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText },
        configurable: true,
      });

      render(<UserProfileView user={KAPRODI_USER} />);

      const copyNipBtn = screen.getByRole("button", {
        name: "Salin NIP / ID Pegawai",
      });
      await user.click(copyNipBtn);

      expect(writeText).toHaveBeenCalledWith(KAPRODI_USER.nip);
    });

    it("mengubah tema, menavigasi ke /menu, dan membuka modal konfirmasi keluar", async () => {
      const user = userEvent.setup();
      render(<UserProfileView user={KAPRODI_USER} />);

      // Toggle tema ke Gelap
      const darkBtn = screen.getByRole("button", { name: /Gelap/i });
      await user.click(darkBtn);
      expect(document.documentElement.getAttribute("data-theme")).toBe("dark");

      // Klik Portal Menu Utama
      const portalBtn = screen.getByRole("button", {
        name: /Portal Menu Utama/i,
      });
      await user.click(portalBtn);
      expect(mockPush).toHaveBeenCalledWith("/menu");

      // Klik Keluar -> modal konfirmasi muncul
      const logoutBtn = screen.getByRole("button", { name: /^Keluar$/i });
      await user.click(logoutBtn);
      expect(screen.getByText("Konfirmasi Keluar")).toBeInTheDocument();
    });
  });
});
