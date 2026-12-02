# Tutorial Alat Testing Otomatis

Proyek **NodeCraft.ID — Modul Notulensi & Dashboard** menggunakan tiga alat utama untuk pengujian otomatis:
1. **Vitest + React Testing Library (`jsdom`)** — Unit Test, Integration Test, dan UI/Component Test (Test Tampilan).
2. **Postman** — API Test otomatis menggunakan skrip assertion `pm.test(...)`.
3. **GitHub Actions** — Continuous Integration (CI) Pipeline.

---

## 1. Vitest + React Testing Library (Unit, Integration & UI Test)

### A. Konfigurasi
- **Konfigurasi Utama**: `vitest.config.ts`
  - Environment: `jsdom` (mensimulasikan DOM browser untuk pengujian komponen React).
  - `globals: true` dan `setupFiles: ["./vitest.setup.ts"]`.
  - Path alias `@/*` mengarah ke root proyek.
- **Setup Matcher DOM**: `vitest.setup.ts` mengimpor `@testing-library/jest-dom/vitest` agar assertion seperti `.toBeInTheDocument()`, `.toHaveAttribute()`, dll. tersedia.

### B. Cara Menjalankan
1. **Instalasi Dependensi**:
   ```bash
   npm ci
   ```
2. **Generate Prisma Client**:
   ```bash
   npm run db:generate
   ```
3. **Jalankan Seluruh Test Suite (termasuk Live-DB Integration Test)**:
   > Prasyarat: isi `DATABASE_URL` di `.env`, lalu jalankan `npm run db:migrate` dan `npm run db:seed`.
   ```bash
   npm test
   ```
4. **Jalankan Suite Tanpa Live DB (Mode CI)**:
   ```bash
   npm run test:ci
   ```
5. **Jalankan Mode Watch (saat pengembangan)**:
   ```bash
   npm run test:watch
   ```
6. **Jalankan File Test Tertentu**:
   ```bash
   npx vitest run modules/auth/__tests__/login-form.test.tsx
   ```

---

## 2. Postman (Automated API Testing)

### A. File Koleksi & Environment
- **Koleksi**: `docs/postman/NodeCraft-Notulensi-Dashboard.postman_collection.json`
- **Environment**: `docs/postman/NodeCraft-Local.postman_environment.json`

### B. Langkah Pengujian di Postman
1. Jalankan server pengembangan lokal:
   ```bash
   npm run dev
   ```
   *(Pastikan database MySQL lokal sudah berjalan dan di-seed dengan `npm run db:seed`.)*
2. Buka aplikasi **Postman**, klik **Import**, lalu pilih kedua file JSON dari folder `docs/postman/`.
3. Di pojok kanan atas Postman, pilih environment **NodeCraft Local Environment**.
4. Klik kanan pada koleksi **NodeCraft.ID - Modul Notulensi & Dashboard API** → pilih **Run collection**.
5. Pastikan urutan eksekusi dimulai dari folder **1. Auth** (agar cookie sesi `nodecraft_session` tersimpan untuk request berikutnya), lalu klik **Run**.
6. Periksa hasil assertion `pm.test(...)` pada ringkasan **Collection Runner**.

---

## 3. GitHub Actions (CI Pipeline)

### A. File Workflow
- `.github/workflows/ci.yml`

### B. Alur Eksekusi Otomatis
Setiap kali terjadi `push` atau `pull_request` ke branch `main`, `master`, atau `develop`, GitHub Actions menjalankan job `Lint & Automated Tests (Vitest)` di runner `ubuntu-latest` (Node.js 22):
1. `actions/checkout@v4` — Mengambil kode sumber terbaru.
2. `actions/setup-node@v4` — Menyiapkan Node.js 22 dengan cache `npm`.
3. `npm ci` — Memasang seluruh dependensi.
4. `npm run db:generate` — Menghasilkan Prisma Client types.
5. `npm run lint` — Memeriksa aturan ESLint (`continue-on-error: true`).
6. `npm run test:ci` — Menjalankan 46 file test otomatis (366 test).

### C. Melihat Hasil CI di GitHub
1. Buka tab **Actions** pada repository GitHub.
2. Pilih workflow **CI Automated Testing**.
3. Klik run terbaru dan buka job **Lint & Automated Tests (Vitest)** untuk melihat log hasil pengujian.
