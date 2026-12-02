# Link Repository & Struktur File Pengujian

- **URL Repository GitHub**: https://github.com/Sistem-Informasi-RPL-UPI/NodeCraft.ID-modul-notulensi-dashboard
- **Remote Origin**: `https://github.com/Sistem-Informasi-RPL-UPI/NodeCraft.ID-modul-notulensi-dashboard.git`

---

## Struktur File Pengujian & Dokumentasi di Repository

| Kategori | Path File | Keterangan |
| :--- | :--- | :--- |
| **Test Case (Excel)** | `docs/test_case.xlsx` | Daftar test case terstruktur dengan penandaan **Level** dan **Objective** masing-masing. |
| **Tutorial Alat** | `docs/tutorial.md` | Panduan instalasi & penggunaan Vitest/RTL, Postman, dan GitHub Actions CI. |
| **Hasil Pengujian (PDF)** | `docs/hasil.pdf` | Laporan hasil eksekusi pengujian otomatis (`npm test`, `npm run test:ci`, `npm run lint`). |
| **Analisis Kegagalan** | `docs/analisis_kegagalan.md` | Analisis akar masalah kegagalan Live-DB test, ESLint, dan skenario negative testing. |
| **Link Repository** | `docs/link_repository.md` | Tautan repository GitHub dan indeks file pengujian. |
| **Postman Collection** | `docs/postman/NodeCraft-Notulensi-Dashboard.postman_collection.json` | Koleksi request API beserta skrip assertion `pm.test(...)`. |
| **Postman Environment** | `docs/postman/NodeCraft-Local.postman_environment.json` | Variabel environment lokal (`baseUrl`, akun demo, `createdTargetId`). |
| **CI Pipeline** | `.github/workflows/ci.yml` | Workflow GitHub Actions untuk lint & test otomatis (`npm run test:ci`). |
| **Test Tampilan Baru** | `modules/auth/__tests__/login-form.test.tsx` | Pengujian UI komponen `LoginForm` dengan React Testing Library. |
| **Konfigurasi Test** | `vitest.config.ts`, `vitest.setup.ts`, `package.json` | Konfigurasi Vitest (`jsdom`) dan script `test` / `test:ci`. |
