import { expect, test } from "@playwright/test";
import { E2E_ACCOUNTS, loginAs } from "./helpers/auth";

test.describe("Modul Autentikasi & Pusat SSO (E2E)", () => {
  test("TC-E2E-01: User belum login diarahkan ke /login saat mengakses rute terproteksi", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
    await expect(
      page.getByRole("button", { name: /^Masuk$/i }),
    ).toBeVisible();
  });

  test("TC-E2E-02: Login gagal dengan kata sandi salah tetap bertahan di /login", async ({
    page,
  }) => {
    await page.goto("/login");
    await page
      .locator('input[name="identifier"]')
      .fill(E2E_ACCOUNTS.Kaprodi.email);
    await page.locator('input[name="password"]').fill("PasswordSalah999!");
    await page.getByRole("button", { name: /^Masuk$/i }).click();

    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText(/salah|gagal|tidak valid/i).first()).toBeVisible(
      { timeout: 10_000 },
    );
  });

  test("TC-E2E-03: Endpoint OIDC Discovery (/.well-known/openid-configuration) merespons metadata SSO valid", async ({
    request,
  }) => {
    const res = await request.get("/.well-known/openid-configuration");
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty("issuer");
    expect(body).toHaveProperty("authorization_endpoint");
    expect(body).toHaveProperty("token_endpoint");
    expect(body).toHaveProperty("jwks_uri");
  });

  test("TC-E2E-04: Login sukses Kaprodi mengarahkan ke Portal Menu Utama (/menu)", async ({
    page,
  }) => {
    await loginAs(page, "Kaprodi");
    await expect(page.getByText(/Mochamad Iqbal/i).first()).toBeVisible();
  });
});
