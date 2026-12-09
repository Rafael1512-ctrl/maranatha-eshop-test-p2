# Panduan Testing

Panduan ini menjelaskan cara menjalankan dan menambah test untuk Maranatha. API menggunakan `bun:test`; integration test memakai MySQL nyata. Web menggunakan Playwright untuk E2E.

## Peta test

| Lokasi | Cakupan | Jenis | Perlu database? | Perlu jaringan/browser? |
|---|---|---|---|---|
| `apps/api/tests/unit/order-code.test.ts` | Format kode order | Unit | Tidak | Tidak |
| `apps/api/tests/unit/auth.test.ts` | Token dan password admin | Unit | Tidak | Tidak |
| `apps/api/tests/unit/member-session.test.ts` | Token dan cookie member | Unit | Tidak | Tidak |
| `apps/api/tests/unit/s3.test.ts` | Validasi upload dan presigner | Unit | Tidak | Tidak |
| `apps/api/tests/unit/env.test.ts` | Pembacaan konfigurasi environment | Unit | Tidak | Tidak |
| `apps/api/tests/unit/shared.test.ts` | Validasi schema order bersama | Unit | Tidak | Tidak |
| `apps/api/tests/admin-auth.test.ts` | Login, logout, dan proteksi admin | Integration | Ya | Tidak |
| `apps/api/tests/admin-orders.test.ts` | Daftar, detail, approve, dan cancel order | Integration | Ya | Tidak |
| `apps/api/tests/admin-products.test.ts` | CRUD produk admin dan presigned upload | Integration | Ya | Tidak |
| `apps/api/tests/db.test.ts` | Seed, schema, dan constraint database | Integration | Ya | Tidak |
| `apps/api/tests/member-auth.test.ts` | Registrasi, login, dan sesi member | Integration | Ya | Tidak |
| `apps/api/tests/orders.test.ts` | Pembuatan, validasi, dan lookup order | Integration | Ya | Tidak |
| `apps/api/tests/products.test.ts` | Daftar dan detail produk publik | Integration | Ya | Tidak |
| `apps/web/e2e/catalog.spec.ts` | Katalog dan cart, termasuk persistensi setelah reload | E2E | Ya, melalui API | Ya |
| `apps/web/e2e/checkout.spec.ts` | Checkout dan instruksi transfer | E2E | Ya, melalui API | Ya |
| `apps/web/e2e/admin-approval.spec.ts` | Admin menyetujui order | E2E | Ya, melalui API | Ya |
| `apps/web/e2e/member-auth.spec.ts` | Registrasi, login, dan logout member | E2E | Ya, melalui API | Ya |

`catalog.spec.ts` berisi dua skenario. Total ada lima skenario E2E.

## Prasyarat

- Bun versi `1.1` atau lebih baru.
- Docker untuk menjalankan MySQL.
- Chromium Playwright untuk E2E.

Nyalakan MySQL test dari root repository:

```powershell
docker compose up -d mysql-test
```

Integration test memakai database `maranatha_test` pada `localhost:3308`. URL test saat ini ditetapkan di `apps/api/tests/setup.ts` sebagai `TEST_URL`; belum menggunakan variabel `DATABASE_URL_TEST`.

Test API menjalankan migrasi dan seed melalui helper setup. Jalankan test dari `apps/api`, karena migrasi mencari folder `./drizzle` berdasarkan direktori kerja.

## Menjalankan test

### Unit test saja

Dari `apps/api`:

```powershell
bun test tests/unit
```

Untuk satu file:

```powershell
bun test tests/unit/auth.test.ts
```

Unit test tidak memerlukan MySQL.

### Seluruh test API

Dari root, nyalakan database test:

```powershell
docker compose up -d mysql-test
```

Lalu jalankan test dari `apps/api`:

```powershell
Set-Location apps/api
bun test
```

Perintah ini menjalankan unit dan integration test. Jangan jalankan suite dari root: `runMigrations()` mencari `./drizzle` relatif terhadap direktori kerja.

Untuk menjalankan satu integration test:

```powershell
bun test tests/orders.test.ts
```

### Typecheck API

Dari root repository:

```powershell
bun run typecheck
```

### Svelte check

Dari `apps/web`:

```powershell
bun run --bun svelte-kit sync
bun run --bun svelte-check --tsconfig ./tsconfig.json
```

### E2E Playwright

E2E lokal memerlukan MySQL development pada port `3306`, API yang berjalan, dan Chromium. Playwright akan menjalankan server Vite/web sendiri; API tidak dijalankan oleh konfigurasi Playwright.

1. Pastikan `apps/api/.env` sudah diisi mengikuti `.env.example`.
2. Nyalakan MySQL development dari root:

   ```powershell
   docker compose up -d mysql
   ```

3. Dari terminal pertama, jalankan migrasi, seed, lalu API:

   ```powershell
   Set-Location apps/api
   bun --env-file=.env -e "import { runMigrations } from './src/db/migrate.ts'; await runMigrations()"
   bun --env-file=.env run src/seed.ts
   bun --env-file=.env run src/index.ts
   ```

4. Dari terminal kedua, jalankan E2E:

   ```powershell
   Set-Location apps/web
   bunx playwright install chromium
   bun --env-file=../api/.env x playwright test --reporter=list
   ```

API internal default adalah `http://localhost:8787`, dan Playwright menjalankan web pada `http://127.0.0.1:5173`. Jangan jalankan Vite manual bersamaan dengan Playwright.

Untuk menjalankan satu file:

```powershell
bunx playwright test e2e/catalog.spec.ts --reporter=list
```

Trace dan hasil test lokal berada di `apps/web/test-results/`. Jangan commit folder hasil tersebut.

## Menulis test API

Test API membuat aplikasi dengan `buildApp({ pool, env })` lalu memanggilnya langsung menggunakan `app.request(...)`. Pola ini tidak memerlukan server HTTP terpisah.

Contoh test endpoint admin:

```ts
const app = buildApp({ pool, env });

const res = await app.request("/api/admin/me", {
  headers: {
    cookie: `${ADMIN_COOKIE}=${adminToken(env.adminSessionSecret)}`,
  },
});

expect(res.status).toBe(200);
expect(await res.json()).toEqual({ role: "admin" });
```

Lihat `apps/api/tests/admin-auth.test.ts` untuk contoh lengkap. Test mengisi object `env` sendiri. Untuk endpoint terproteksi, gunakan helper token dan konstanta cookie dari modul auth; lakukan login HTTP hanya ketika alur login itu sendiri yang diuji.

Untuk test yang mengubah data, gunakan `resetToSeed()` dari `apps/api/tests/setup.ts` bila perlu mengembalikan database ke kondisi seed. Test integration menggunakan MySQL nyata, jadi isolasikan perubahan data dan jangan mengandalkan urutan test.

Generic hasil `pool.query<T>()` harus menggunakan tipe baris `mysql2`, contohnya:

```ts
type ProductRow = RowDataPacket & { id: number; name: string };
const [rows] = await pool.query<ProductRow[]>("SELECT id, name FROM products");
```

## Menulis test E2E

Test Playwright berada di `apps/web/e2e/` dengan pola nama `*.spec.ts`. Utamakan interaksi browser dan assertion terhadap tampilan, URL, atau perilaku pengguna.

Lihat `apps/web/e2e/checkout.spec.ts` sebagai contoh. Beberapa halaman memerlukan hydration; test yang ada menunggu respons `/api/auth/me` sebelum berinteraksi. Gunakan email unik, misalnya email dengan timestamp, pada skenario registrasi agar test dapat dijalankan berulang kali.

## Struktur dan penamaan

- Unit API: `apps/api/tests/unit/*.test.ts`
- Integration API: `apps/api/tests/*.test.ts`
- Web E2E: `apps/web/e2e/*.spec.ts`

Nama test sebaiknya menjelaskan perilaku yang diuji, bukan detail implementasi internal.

## Kontrak error API

Error API menggunakan JSON dengan kode huruf kapital. Assert status HTTP dan body sesuai kontrak endpoint.

| Kode | Makna |
|---|---|
| `VALIDATION` | Body atau input tidak valid |
| `NOT_FOUND` | Resource tidak ditemukan |
| `UNAUTHORIZED` | Sesi atau autentikasi tidak valid |
| `WRONG_PASSWORD` | Password admin salah |
| `WRONG_CREDENTIALS` | Kredensial member salah |
| `EMAIL_TAKEN` | Email member sudah digunakan |
| `PRODUCT_UNAVAILABLE` | Produk tidak ada atau tidak aktif |
| `OUT_OF_STOCK` | Stok tidak mencukupi; response pembuatan order juga berisi `items` |
| `INVALID_STATE` | Transisi status order tidak diizinkan |
| `INVALID_CONTENT_TYPE` | Tipe konten upload tidak diizinkan |

Contoh:

```ts
expect(res.status).toBe(400);
expect(await res.json()).toEqual({ error: "VALIDATION" });
```

Untuk `OUT_OF_STOCK`, assert juga isi `items` yang menunjukkan `productId` dan jumlah stok tersedia.

## Pemecahan masalah

### `ER_ACCESS_DENIED` atau koneksi MySQL gagal

Pastikan container aktif:

```powershell
docker compose ps mysql-test
```

Untuk integration test, pastikan MySQL test memakai kredensial `root` / `root`, database `maranatha_test`, dan port host `3308` seperti konfigurasi `docker-compose.yml` dan `tests/setup.ts`.

### Migrasi tidak ditemukan

Jalankan API test dari folder `apps/api`:

```powershell
Set-Location apps/api
bun test
```

Migrasi menggunakan path relatif `./drizzle`.

### Port `3308` sedang dipakai

Periksa container dan aplikasi lain yang menggunakan port tersebut. Integration test mengharapkan MySQL test dapat diakses melalui `localhost:3308`.

### Test E2E gagal karena API tidak tersedia

Pastikan API sudah berjalan pada port `8787`, environment API sudah dimuat, dan `API_INTERNAL_URL` mengarah ke API. Playwright hanya memulai web/Vite, bukan API atau MySQL.

### Test E2E flaky

Gunakan locator berdasarkan role atau label, tunggu respons atau perubahan UI yang relevan, dan hindari jeda tetap seperti `waitForTimeout`. Gunakan identifier unik untuk data yang dibuat oleh test.
