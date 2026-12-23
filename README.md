# HAJE ATTENDANCE — starter project

## Aturan
- Absen masuk satu kali per karyawan per tanggal WIB.
- Sebelum 09.00 WIB: `HADIR`.
- Mulai 09.00 WIB: `TERLAMBAT`.
- Tidak ada check-in: belum tercatat; status ALPHA perlu direkap setelah hari kerja selesai.
- Jam/status dihitung di Cloudflare Worker, bukan dari jam perangkat.

## Komponen
- `index.html`, `style.css`, `app.js`: halaman karyawan.
- `admin.html`, `admin.js`: dashboard admin.
- `worker.js`: API.
- `schema.sql`: tabel dan contoh data.
- `wrangler.toml`: konfigurasi Cloudflare.

## Deploy ringkas
1. Buat Cloudflare D1 database bernama `haje-attendance`, lalu jalankan isi `schema.sql`.
2. Buat bucket R2 bernama `haje-attendance-photos`.
3. Isi `database_id` pada `wrangler.toml`.
4. Deploy Worker dengan Wrangler (`npx wrangler deploy`).
5. Atur secret Worker `ADMIN_TOKEN` dengan nilai acak yang kuat (`npx wrangler secret put ADMIN_TOKEN`).
6. Ganti `GANTI_DENGAN_URL_CLOUDFLARE_WORKER` pada `app.js` dan `admin.js` dengan URL Worker.
7. Hosting file HTML/CSS/JS melalui GitHub Pages atau Cloudflare Pages.
8. Ganti data contoh karyawan di D1 dengan data sebenarnya.

## Penting
- Halaman admin meminta token rahasia. Jangan taruh token di file JavaScript publik.
- Foto dilayani melalui endpoint admin yang memerlukan token.
- Browser kamera membutuhkan HTTPS atau localhost.
- Foto adalah bukti visual, bukan pengenalan wajah/face matching.
- Tambahkan nama karyawan melalui SQL D1, misalnya:
  `INSERT INTO employees(id,name,employee_code) VALUES('emp-003','Nama Karyawan','H-003');`
- CORS pada starter ini dibuka untuk memudahkan uji coba. Untuk produksi, batasi origin ke domain website.
- Tambahkan autentikasi karyawan, perlindungan spam/rate-limit, retensi/penghapusan foto, serta kebijakan privasi sebelum dipakai operasional.
