import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers/auth";

test.describe("RBAC Multi-Role & Navigasi Modul Inti (E2E)", () => {
  test("TC-E2E-05: Kaprodi dapat mengakses Dashboard, Master Target, Tiket, Rapat, dan Arsip", async ({
    page,
  }) => {
    await loginAs(page, "Kaprodi");

    for (const path of ["/dashboard", "/target", "/tiket", "/rapat", "/arsip"]) {
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(path));
    }
  });

  test("TC-E2E-06: Dosen ditolak dari /target & /users namun dapat mengakses /dashboard dan /tiket", async ({
    page,
  }) => {
    await loginAs(page, "Dosen");

    await page.goto("/target");
    await expect(page).toHaveURL(/\/menu/);

    await page.goto("/users");
    await expect(page).toHaveURL(/\/menu/);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto("/tiket");
    await expect(page).toHaveURL(/\/tiket/);
  });

  test("TC-E2E-07: Admin dapat mengakses /users dan Admin_SSO dapat mengakses /sso-clients", async ({
    browser,
  }) => {
    // Sesi Admin
    const adminCtx = await browser.newContext();
    const adminPage = await adminCtx.newPage();
    await loginAs(adminPage, "Admin");
    await adminPage.goto("/users");
    await expect(adminPage).toHaveURL(/\/users/);
    await adminCtx.close();

    // Sesi Admin_SSO (terpisah, menunjukkan keunggulan multi-context Playwright)
    const ssoCtx = await browser.newContext();
    const ssoPage = await ssoCtx.newPage();
    await loginAs(ssoPage, "Admin_SSO");
    await ssoPage.goto("/sso-clients");
    await expect(ssoPage).toHaveURL(/\/sso-clients/);
    await ssoCtx.close();
  });
});
