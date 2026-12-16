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

Buka `http://localhost:3000`. CRM ada di tautan **Login Staf (CRM)** pada footer, atau `http://localhost:3000/#crm`.

### Akun untuk masuk

Tidak ada akun bawaan dengan password tetap. Password tidak pernah ditulis di repo; tiap orang membuat akunnya sendiri.

| Cara | Akun yang dibuat | Password |
|---|---|---|
| Jalankan `npm start` pertama kali (database tanpa pengguna) | 1 manajer: email dari `ADMIN_EMAIL` (bawaan `manajer@indobuanaberkah.local`) | Dari `ADMIN_PASSWORD`; bila kosong, password acak **dicetak sekali di terminal** |
| `npm run seed:demo` (database kosong, hanya untuk percobaan) | Owner `admin@indobuanaberkah.local`, Manajer `manajer@contoh.local`, PIC `rina@contoh.local` dan `dimas@contoh.local`, plus 10 contoh prospek (`npm run seed:extra` menambah 15 lagi) |
| `psql "$DATABASE_URL" -v pw_owner='...' -v pw_manajer='...' -v pw_pic='...' -f db/seeds/akun-demo.sql` | Owner, Manajer, dan dua PIC berdomain `@indobuanaberkah.local`, tanpa prospek. Password di-hash bcrypt oleh `pgcrypto` | Sesuai yang Anda ketik di perintah (tidak tersimpan di repo) | Acak, **dicetak di terminal** saat perintah dijalankan; catat saat itu juga |
| `npm run user:add -- "Nama" email@perusahaan.co.id pic "password-minimal-10"` | Satu pengguna dengan peran `admin` (Owner), `manajer`, atau `pic` | Sesuai yang Anda ketik |

Lupa password lokal? Buat akun manajer baru dengan `npm run user:add`, atau hapus dan buat ulang database (`dropdb ibb && createdb ibb`, seluruh data ikut terhapus).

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
# Akun manajer pertama, dibuat sekali saat belum ada pengguna
ADMIN_EMAIL=manajer@indobuanaberkah.local
ADMIN_PASSWORD=
# Alamat situs React pada email konfirmasi (tautan cek status: PUBLIC_URL/?tiket=...#cek-status)
PUBLIC_URL=http://localhost:5173
# Batas inquiry per alamat IP per jam
INQUIRY_RATE_LIMIT=10
# Zona waktu untuk jam kerja SLA
TZ=Asia/Jakarta
# Isi 1 bila server di belakang proxy HTTPS (Nginx, Cloudflare)
TRUST_PROXY=
# Email (SMTP). Bila SMTP_HOST kosong, email hanya dicatat di tabel outbox
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
MAIL_FROM="PT Indo Buana Berkah <noreply@indobuanaberkah.com>"
# Email staf yang diberi tahu tiap ada inquiry baru (opsional)
ADMIN_NOTIFY=
```

Server, migrasi, skrip, dan tes membaca `backend/.env` otomatis bila ada (contoh singkat di `.env.example`).
Variabel yang sudah diset di environment tidak ditimpa. Yang penting:
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`: **tanpa SMTP, email tidak terkirim**; isinya hanya dicatat di tabel `outbox`.
- `DATABASE_URL`: alamat database PostgreSQL. Bawaan `postgres://postgres@localhost:5432/ibb`.
- `PUBLIC_URL`: alamat situs React pada email konfirmasi. Tautan di email membuka dialog Cek Status dengan nomor tiket terisi; kode akses tetap diketik pelanggan.
- `ADMIN_NOTIFY`: email staf yang diberi tahu tiap ada inquiry baru.
- `DATA_DIR`: lokasi dokumen unggahan (default `./data`). Datanya sendiri ada di PostgreSQL.

## 4. Data contoh (opsional)
Hanya untuk percobaan, pada basis data kosong: `npm run seed:demo`. Password akun contoh dicetak di konsol.
**Jangan jalankan pada data sebenarnya.**

## 5. Pengujian
`npm test` menjalankan 53 pengujian otomatis (validasi, keamanan, hak akses, scoring, SLA, status tiket, migrasi, kategori, tiket bersamaan) di database PostgreSQL sementara `ibb_test_xxxx` yang dibuat di server `DATABASE_URL` lalu dihapus. User database perlu hak `CREATEDB`.

## 6. Memasang di server (produksi)
1. Siapkan server dengan Node.js 22.13+, PostgreSQL 14+, dan **HTTPS** (disarankan Caddy atau Nginx sebagai reverse proxy). Buat user database khusus aplikasi, bukan `postgres`.
2. Set `NODE_ENV=production` dan `TRUST_PROXY=1` (cookie sesi menjadi `Secure`, alamat IP pengunjung dibaca dari proxy).
3. Jalankan dengan pengelola proses, misalnya `pm2 start server.js --name ibb-web` atau layanan systemd.
4. **Cadangkan database** secara berkala (`pg_dump -Fc ibb > ibb-$(date +%F).dump`) beserta folder `data/uploads/`.
5. Isi SMTP dan ganti password manajer awal.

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
