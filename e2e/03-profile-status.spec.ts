import { expect, test } from "@playwright/test";
import { E2E_ACCOUNTS, loginAs } from "./helpers/auth";

test.describe("Halaman Profil Saya & Status Error 404 (E2E)", () => {
  test("TC-E2E-08: Klik avatar sidebar membuka /profil, menampilkan data kepegawaian, dan toggle tema bekerja", async ({
    page,
  }) => {
    await loginAs(page, "Kaprodi");
    await page.goto("/dashboard");

    await page.getByRole("link", { name: "Profil Saya" }).click();
    await expect(page).toHaveURL(/\/profil/);

    await expect(
      page.getByRole("heading", { name: "Profil Saya" }),
    ).toBeVisible();
    await expect(page.getByText(E2E_ACCOUNTS.Kaprodi.nip)).toBeVisible();
    await expect(page.getByText(E2E_ACCOUNTS.Kaprodi.email)).toBeVisible();

    // Uji preferensi tema Gelap -> Terang
    await page.getByRole("button", { name: "Gelap", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.getByRole("button", { name: "Terang", exact: true }).click();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
  });

  test("TC-E2E-09: URL tidak valid menampilkan halaman HTTP 404 dengan tombol navigasi", async ({
    page,
  }) => {
    const response = await page.goto("/halaman-tidak-ditemukan-kvv-test");
    expect(response?.status()).toBe(404);

    await expect(page.getByText("HTTP 404")).toBeVisible();
    await expect(page.getByText("Halaman Tidak Ditemukan")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Kembali ke Dashboard" }),
    ).toBeVisible();
  });
});
