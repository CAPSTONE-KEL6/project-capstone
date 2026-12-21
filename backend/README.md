# Backend: API dan CRM-lite PT Indo Buana Berkah

Server Express untuk API (inquiry, cek status, login, CRM), database PostgreSQL, email, dan unggah dokumen.
Folder `public/` berisi tampilan HTML lama yang masih dilayani server ini; tampilan baru dibangun dengan React di `../frontend/`.

## 1. Menjalankan (lokal)
Butuh **Node.js 22.13 atau lebih baru** (LTS 22 atau 24) dan **PostgreSQL 14 atau lebih baru**.

```bash
# 1. Buat database kosong (sekali saja)
createdb ibb

# 2. Jalankan backend
cd backend
npm install
export DATABASE_URL=postgres://postgres@localhost:5432/ibb   # sesuaikan user, password, host
npm start
```

`npm start` menjalankan migrasi otomatis (`db/migrations/*.sql`, urut nama berkas) sebelum server menerima request.
Migrasi juga bisa dijalankan terpisah dengan `npm run db:migrate`. Migrasi yang sudah jalan dicatat di tabel
`schema_migrations` dan tidak diulang. Rincian tabel ada di [`../docs/DATABASE.md`](../docs/DATABASE.md).

Buka `http://localhost:3000`. CRM dibuka lewat path rahasia per peran yang diatur di `.env`
(`STAFF_PATH_ADMIN`, `STAFF_PATH_MANAJER`, `STAFF_PATH_PIC`). Tautan lama **Login Staf (CRM)** dan `#crm`
tetap ada, lalu dialihkan ke path milik peran yang sedang login. Jangan bagikan path ini.

### Akun dummy untuk masuk

Jalankan `npm run seed:demo` sekali pada database kosong. Akun dan passwordnya tetap, disimpan ter-hash bcrypt di tabel `users` (tidak dicetak di terminal).

| Peran | Email | Password | Halaman setelah login |
|---|---|---|---|
| Admin (Owner) | `admin@gmail.com` | `adminibb123` | `STAFF_PATH_ADMIN` |
| Manajer | `manajer@gmail.com` | `manajeribb123` | `STAFF_PATH_MANAJER` |
| PIC | `pic@gmail.com` | `picibb123` | `STAFF_PATH_PIC` |
| PIC | `pic2@gmail.com` | `picibb123` | `STAFF_PATH_PIC` |

`seed:demo` juga mengisi 10 prospek contoh; `npm run seed:extra` menambah 15 lagi.
Alternatif tanpa prospek: `psql "$DATABASE_URL" -f db/seeds/akun-demo.sql` memakai akun dan password yang sama.
Tambah akun lain lewat CRM (Pengaturan) atau `npm run user:add -- "Nama" email@perusahaan.co.id pic "password-minimal-10"`.

## 2. Pengguna dan peran
| Peran | Hak akses |
|---|---|
| Manajer (`manajer`) | Semua: menugaskan PIC, mengubah tahapan, pengaturan skor dan SLA, kelola pengguna, log audit |
| PIC penjualan (`pic`) | Hanya prospek yang ditugaskan kepadanya: ubah tahapan, catat aktivitas, kirim email |
| Owner (`admin`) | Memantau seluruh prospek, dashboard, dan log audit (hanya baca) |

Tambah pengguna lewat **CRM, Pengaturan, Tambah pengguna**, atau lewat terminal:
`npm run user:add -- "Nama" email@perusahaan.co.id pic "password-minimal-10"`.

## 3. Konfigurasi
Buat file `backend/.env` sendiri (file ini tidak ikut ke Git) dengan isi berikut, sesuaikan nilainya:

```env
PORT=3000
NODE_ENV=development
# Koneksi PostgreSQL
DATABASE_URL=postgres://postgres@localhost:5432/ibb
PG_POOL_MAX=10
# Isi true bila server database mewajibkan SSL (mis. layanan cloud)
PGSSL=
# Lokasi dokumen unggahan
DATA_DIR=./data
# Alamat situs React pada email konfirmasi (tautan cek status: PUBLIC_URL/?tiket=...#cek-status)
PUBLIC_URL=http://localhost:5173
# Batas inquiry per alamat IP per jam
INQUIRY_RATE_LIMIT=10
# Zona waktu untuk jam kerja SLA
TZ=Asia/Jakarta
# Isi 1 bila server di belakang proxy HTTPS (Nginx, Cloudflare)
TRUST_PROXY=
# Path rahasia halaman staf; kosongkan untuk dibuat acak saat server pertama jalan
STAFF_PATH_ADMIN=
STAFF_PATH_MANAJER=
STAFF_PATH_PIC=
# Email (SMTP). Bila SMTP_HOST kosong, email hanya dicatat di tabel outbox
# Gmail: aktifkan 2FA lalu buat Google App Password (16 karakter), pakai itu sebagai SMTP_PASS
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=akun@gmail.com
SMTP_PASS=
MAIL_FROM="PT Indo Buana Berkah <akun@gmail.com>"
MAIL_REPLY_TO=pondok.tirani@gmail.com
# Email staf yang diberi tahu tiap ada inquiry baru (opsional)
ADMIN_NOTIFY=
```

Server, migrasi, skrip, dan tes membaca `backend/.env` otomatis bila ada (contoh singkat di `.env.example`).
Variabel yang sudah diset di environment tidak ditimpa. Yang penting:
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`: **tanpa SMTP, email tidak terkirim**; isinya hanya dicatat di tabel `outbox`. Untuk Gmail, `SMTP_PASS` harus Google App Password, bukan password akun. `MAIL_FROM` sebaiknya alamat Gmail yang sama dengan `SMTP_USER` (atau alias yang sudah diverifikasi di Gmail). Restart backend setelah mengubah `.env`.
- `STAFF_PATH_ADMIN`, `STAFF_PATH_MANAJER`, `STAFF_PATH_PIC`: path rahasia halaman CRM per peran. Format `/...` (8–120 karakter `A-Za-z0-9_-`). Bila kosong, server membuat token acak dan mencetaknya; simpan ke `.env` agar tidak berubah saat restart. `/api/staff-path` hanya mengembalikan path milik peran yang sedang login.
- `DATABASE_URL`: alamat database PostgreSQL. Bawaan `postgres://postgres@localhost:5432/ibb`.
- `PUBLIC_URL`: alamat situs React pada email konfirmasi. Tautan di email membuka dialog Cek Status dengan nomor tiket terisi; kode akses tetap diketik pelanggan.
- `MAIL_REPLY_TO`: alamat yang dipakai sebagai `Reply-To` saat pelanggan membalas email notifikasi.
- `ADMIN_NOTIFY`: email staf yang diberi tahu tiap ada inquiry baru.
- `DATA_DIR`: lokasi dokumen unggahan (default `./data`). Datanya sendiri ada di PostgreSQL.

## 4. Data contoh (opsional)
Hanya untuk percobaan, pada basis data kosong: `npm run seed:demo` (akun dummy dengan password tetap seperti tabel di atas).
**Jangan jalankan pada data sebenarnya.**

## 5. Pengujian
`npm test` menjalankan 53 pengujian otomatis (validasi, keamanan, hak akses, scoring, SLA, status tiket, migrasi, kategori, tiket bersamaan) di database PostgreSQL sementara `ibb_test_xxxx` yang dibuat di server `DATABASE_URL` lalu dihapus. User database perlu hak `CREATEDB`.

## 6. Memasang di server (produksi)
1. Siapkan server dengan Node.js 22.13+, PostgreSQL 14+, dan **HTTPS** (disarankan Caddy atau Nginx sebagai reverse proxy). Buat user database khusus aplikasi, bukan `postgres`.
2. Set `NODE_ENV=production` dan `TRUST_PROXY=1` (cookie sesi menjadi `Secure`, alamat IP pengunjung dibaca dari proxy).
3. Jalankan dengan pengelola proses, misalnya `pm2 start server.js --name ibb-web` atau layanan systemd.
4. **Cadangkan database** secara berkala (`pg_dump -Fc ibb > ibb-$(date +%F).dump`) beserta folder `data/uploads/`.
5. Isi SMTP dan ganti password akun dummy sebelum dipakai.

## 7. Keamanan yang sudah ada
Password di-hash (bcrypt); sesi cookie `HttpOnly` dan `SameSite=Lax` dengan masa berlaku 8 jam; login dikunci setelah 5 kegagalan;
pembatas laju pada inquiry dan cek status; header CSRF pada seluruh permintaan tulis; kueri berparameter; validasi sisi server;
dokumen hanya PDF, DOC, DOCX, XLS, XLSX maksimal 5 MB dengan pemeriksaan isi berkas, disimpan dengan nama acak di luar folder publik;
cek status memakai kode akses acak (disimpan sebagai hash); honeypot anti-bot; header keamanan dan CSP; log audit.

## 8. Batasan yang perlu diketahui
- Nomor tiket dibuat dengan kunci transaksi PostgreSQL, jadi aman dipakai beberapa proses server sekaligus. Pembatas laju dan kunci login masih di memori tiap proses.
- Belum ada: lupa password, autentikasi dua langkah, verifikasi email pengunjung, dan penghapusan atau anonimisasi data otomatis.
  Permintaan penghapusan data pribadi (UU PDP) saat ini ditangani manual lewat database (hapus baris di `inquiries`; prospek, riwayat, dan data lampiran ikut terhapus; berkasnya di `data/uploads/` dihapus manual).
- Pembatas laju disimpan di memori proses (hilang saat restart).
- Jam kerja SLA (Senin sampai Jumat, 09.00 sampai 17.00) mengikuti zona waktu server; atur `TZ=Asia/Jakarta` bila perlu. Hari libur nasional belum diperhitungkan.
- Biaya hosting dan pengelolaan domain di luar cakupan aplikasi.

## 9. Struktur
```
server.js        rute API, autentikasi, keamanan
database.js      pool koneksi PostgreSQL, helper kueri dan transaksi, migrasi
lib.js           kueri CRM, skor, SLA, email
db/migrations/   001_skema_awal.sql (tabel, indeks, view), 002_data_referensi.sql (tahapan, kategori, aturan skor)
db/seeds/        akun-demo.sql (akun demo lewat psql)
public/          index.html, crm.js, crm.css
scripts/         test.js, db-migrate.js, seed-demo.js, seed-extra.js, user-add.js
data/            (dibuat otomatis) uploads/
```
