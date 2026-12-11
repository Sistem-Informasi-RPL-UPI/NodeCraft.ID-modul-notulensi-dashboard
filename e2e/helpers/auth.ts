import { expect, type Page } from "@playwright/test";

export type E2ERole = "Kaprodi" | "Dosen" | "Admin" | "Admin_SSO";

const DEMO_PASSWORD = process.env.E2E_DEMO_PASSWORD || "RplCibiru2026!";

export const E2E_ACCOUNTS: Record<
  E2ERole,
  { email: string; nip: string; nama: string; password: string }
> = {
  Kaprodi: {
    email: "iqbal@upi.edu",
    nip: "920190219910328101",
    nama: "Mochamad Iqbal Ardimansyah, S.T., M.Kom.",
    password: DEMO_PASSWORD,
  },
  Dosen: {
    email: "indira@upi.edu",
    nip: "920190219920423201",
    nama: "Indira Syawanodya, S.Kom., M.Kom.",
    password: DEMO_PASSWORD,
  },
  Admin: {
    email: "admin.rpl@upi.edu",
    nip: "199501102020121003",
    nama: "Admin Prodi RPL",
    password: DEMO_PASSWORD,
  },
  Admin_SSO: {
    email: "admin.sso@upi.edu",
    nip: "199605152022031004",
    nama: "Admin Integrasi SSO",
    password: DEMO_PASSWORD,
  },
};

export async function loginAs(page: Page, role: E2ERole) {
  const account = E2E_ACCOUNTS[role];
  await page.goto("/login");
  await page.locator('input[name="identifier"]').fill(account.email);
  await page.locator('input[name="password"]').fill(account.password);
  await page.getByRole("button", { name: /^Masuk$/i }).click();
  await expect(page).toHaveURL(/\/menu/, { timeout: 15_000 });
}
