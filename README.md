# HAJE ATTENDANCE

Website absensi foto pekerja lapangan PT Haje Sekula Utamaindo.

## Halaman
- Karyawan: /index.html
- Admin: /admin/

## Aturan absensi
- Sebelum 09.00 WIB: HADIR.
- Mulai 09.00 WIB: TERLAMBAT.
- Satu kali absensi per karyawan per tanggal WIB.
- Jam/status dihitung oleh Cloudflare Worker, bukan jam HP.
- Tidak absen belum otomatis ALPHA; admin perlu menutup rekap setelah hari kerja selesai.

## Fitur
- Foto langsung dari kamera HP.
- Karyawan mengetik nama sendiri; nama baru otomatis masuk ke daftar karyawan.
- Isi proyek/lokasi dan ambil foto wajah.
- Admin dapat menghapus foto tanpa menghapus catatan kehadiran.
- Dashboard admin terpisah dengan token server-side.
- Rekap tanggal/proyek, foto, ekspor CSV.
- Tambah dan nonaktifkan karyawan.

## Deploy backend Cloudflare
1. Buat D1 database haje-attendance, lalu jalankan schema.sql.
2. Buat R2 bucket haje-attendance-photos.
3. Isi database_id pada wrangler.toml.
4. Jalankan npx wrangler secret put ADMIN_TOKEN dan masukkan token acak kuat.
5. Deploy Worker dengan npx wrangler deploy.
6. Ganti GANTI_DENGAN_URL_CLOUDFLARE_WORKER di app.js dan admin/admin.js.
7. Aktifkan GitHub Pages: Settings > Pages > Deploy from a branch > main > /(root).

## Keamanan dan privasi
API admin (rekap, foto, dan kelola karyawan) memerlukan token yang diverifikasi Worker. Jangan simpan token dalam source code publik. Untuk membatasi akses URL /admin/ juga, pasang Cloudflare Access. Batasi CORS ke domain situs saat produksi, aktifkan rate limiting/Turnstile, dan tetapkan retensi/penghapusan foto serta pemberitahuan privasi. Foto adalah bukti visual, bukan face recognition. Kamera browser memerlukan HTTPS.