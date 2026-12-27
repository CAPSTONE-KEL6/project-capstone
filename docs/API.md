# Kontrak API: Frontend ↔ Backend

> Kesepakatan antara frontend (React, `frontend/`) dan backend (Express, `backend/`).
> **Bagian A** = endpoint yang sudah ada di kode. **Bagian B** = usulan tambahan yang dibutuhkan frontend React.
> Jika backend mengubah bentuk request/response, perbarui dokumen ini **sebelum** mengubah kode.
> Kebutuhan bisnis ada di `docs/PRD.md`.

## Aturan umum

- Base URL: `/api` (saat development, Vite mem-proxy `/api` ke `http://localhost:3000`).
- Format: JSON, kecuali `POST /api/inquiries` (multipart/form-data) dan unduhan berkas/CSV.
- **Setiap request selain GET/HEAD wajib mengirim header `X-Requested-With: fetch`** (proteksi CSRF). Tanpa header ini server membalas 400.
- Autentikasi: cookie sesi `sid` (HttpOnly, SameSite=Lax, 8 jam). Frontend memakai `credentials: 'include'`; token tidak disimpan di JS.
- Format error: `{ "error": "Pesan dalam Bahasa Indonesia" }`. Pesan ini boleh ditampilkan langsung ke pengguna.

| Status | Arti | Perilaku frontend |
|---|---|---|
| 400 | Input tidak valid | Tampilkan pesan pada form |
| 401 | Sesi habis / belum login | Arahkan ke halaman Login |
| 403 | Peran tidak berwenang | Tampilkan pesan, sembunyikan aksi |
| 404 | Tidak ditemukan | Tampilkan empty state |
| 409 | Konflik (mis. prospek sudah selesai) | Tampilkan pesan |
| 429 | Terlalu banyak percobaan | Tampilkan pesan, nonaktifkan tombol sementara |

Format waktu: **epoch milidetik** (number).

## Daftar pilihan (enum)

| Nama | Nilai |
|---|---|
| Jenis instansi | `BUMN`, `Swasta`, `BUMD`, `Pemda`, `Kementerian` |
| Kategori (tabel `service_categories`) | `Pengembangan Perangkat Lunak`, `Pengadaan Hardware & Software`, `IT Infrastructure`, `Solusi IoT`, `IT Professional Staffing`, `Networking & Security`, `Kartu dan Chip Uang Elektronik`, `Produk Prabayar`, `Lainnya` |
| Target mulai | `Dalam 1 bulan`, `1 sampai 3 bulan`, `Lebih dari 3 bulan` |
| Anggaran | `""` (belum ditentukan), `Di bawah Rp100 juta`, `Rp100 juta sampai Rp500 juta`, `Di atas Rp500 juta` |
| Jadwal | `""` atau tanggal `dd/mm/yy` yang belum lewat, mis. `05/01/27` (data lama bisa berisi teks seperti `Kamis, 10.00 WIB`) |
| Sumber | `Formulir web`, `Email`, `WhatsApp`, `Telepon`, `Referral`, `Lainnya` |
| Jenis aktivitas | `Email`, `Telepon / WhatsApp`, `Rapat`, `Catatan` |
| Peran | `admin` (Owner, hanya baca), `manajer` (mengelola semua), `pic` (hanya prospek miliknya) |
| Tahapan (indeks) | `0` Baru, `1` Dikualifikasi, `2` Konsultasi, `3` Penawaran, `4` Selesai (proposal: Won/Lost, lihat PRD §11). Nilai `hasil` tetap `menang`/`kalah`; tampilan, ekspor CSV, dan log audit memakai diterima/ditolak |
| Prioritas | `Tinggi`, `Sedang`, `Rendah` |

---

## A. Endpoint yang sudah ada

### Publik

#### `GET /api/captcha`
Mengembalikan captcha sekali pakai untuk form inquiry.

```json
{ "id": "...", "svg": "data:image/svg+xml;base64,...", "kedaluwarsa": 1710000000000 }
```
Field `jawabanUji` hanya ada di non-production (untuk test otomatis).

#### `GET /api/options`
Mengembalikan daftar pilihan untuk formulir inquiry (agar form tidak hardcode).

```json
{ "jenis": ["BUMN","Swasta","BUMD","Pemda","Kementerian"], "kategori": ["...kategori aktif..."], "target": ["..."], "anggaran": ["","Di bawah Rp100 juta","Rp100 juta sampai Rp500 juta","Di atas Rp500 juta"] }
```

#### `POST /api/inquiries`
Kirim inquiry. **Content-Type:** `multipart/form-data`.

| Field | Wajib | Aturan |
|---|---|---|
| `nama` | ya | 2-100 karakter |
| `email` | ya | format email |
| `telepon` | tidak | 8-15 angka; boleh `+`, spasi, titik, tanda hubung, kurung. Disimpan tanpa tanda baca, tidak valid -> 400 |
| `instansi` | ya | 2-150 |
| `jenis` | ya | salah satu dari `jenis` |
| `kategori` | ya | salah satu dari `kategori` |
| `target` | ya | salah satu dari `target` |
| `anggaran` | tidak | salah satu dari `anggaran` |
| `keterangan` | ya | 20-2000 |
| `volume` | tidak | bilangan bulat 0-1.000.000.000 (jumlah unit/kebutuhan) |
| `jadwal` | tidak | `dd/mm/yy`, tanggal nyata dan belum lewat (WIB) |
| `persetujuan` | ya | `"true"` (persetujuan penggunaan data, UU PDP) |
| `captcha_id` | ya | id dari `GET /api/captcha` |
| `captcha_jawaban` | ya | jawaban captcha (sekali pakai) |
| `lampiran` | tidak | **PDF/DOCX** saja, maks 4 MB (Vercel menolak kiriman di atas 4,5 MB), isi file divalidasi (magic bytes) |
| `website` | - | honeypot, harus kosong (bot akan ditolak diam-diam) |

**Response 200**
```json
{ "no": "IBB-2605-0001", "kode": "A1B2C3D4E5" }
```
Simpan `kode` (hanya ditampilkan sekali). Rate limit: 10 permintaan/jam/IP. Nilai enum/captcha tidak valid -> 400.

#### `GET /api/status?no=...&kode=...`
Cek status tiket. Rate limit 30 per 10 menit. Kode akses kedaluwarsa -> **410**.

**Response 200**
```json
{ "no": "IBB-2605-0001", "kat": "Solusi IoT", "stage": 0, "stageName": "Baru", "jadwal": "", "created": 1710000000000, "kedaluwarsa": 1717776000000, "lampiran": [{ "nama": "KAK.pdf", "tipe": "pdf", "size": 12345 }], "pesan": [{ "t": 1710000000000, "oleh": "Nama PIC", "isi": "..." }] }
```

### Autentikasi

| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/api/login` | `{ email, password }` | `{ ok: true }` + cookie. 401 jika salah; 429 setelah 5 kali gagal dalam 15 menit |
| POST | `/api/logout` | – | `{ ok: true }` |
| GET | `/api/me` | – | `{ id, nama, email, peran }` |

### CRM (wajib login)

#### `GET /api/state`
Semua data awal CRM sekaligus.
```json
{
  "versi": "120.5775",
  "me":    { "id": 1, "nama": "...", "email": "...", "peran": "manajer" },
  "leads": [Lead],
  "logs":  [{ "t": 0, "u": "pengguna", "a": "aksi", "d": "rincian", "no": "tiket" }],
  "cfg":   Config,
  "users": [{ "id": 1, "nama": "...", "email": "...", "peran": "pic", "aktif": 1 }]
}
```
`versi` adalah penanda perubahan data, dipakai bersama `GET /api/changes`.

Semua peran menerima semua lead, sehingga dashboard dan pipeline sama untuk setiap akun. Untuk PIC, `logs` kosong, dan lead yang bukan miliknya dikirim dengan `terbatas: true`: `nama`, `email`, `telepon`, `file`, dan `files` dikosongkan, begitu juga `catatan` pada checklist legal. `acts` (aktivitas dan tugas) dan `hist` tetap dikirim agar progres antar-PIC terlihat; email dan telepon klien di dalam `cat` diganti `[disembunyikan]`. Mengubah lead milik PIC lain, atau membuka pesan, berkas, dan checklist legalnya, dijawab 403. Selain manajer, `users` hanya berisi daftar PIC aktif. Peran `admin` (Owner) hanya membaca: melihat semua prospek dan log audit tanpa bisa mengubah.

**Bentuk `Lead`:**
```json
{
  "no": "IBB-2611-0001", "nama": "Kontak", "email": "x@y.co.id", "telepon": "081234567890",
  "instansi": "PT ...", "jenis": "BUMN", "kat": "Solusi IoT",
  "tgt": "Dalam 1 bulan", "ang": "Di atas Rp500 juta", "ket": "...",
  "jadwal": "", "src": "Formulir web", "created": 0,
  "picId": 2, "pic": "Nama PIC",
  "skor": 85, "prio": "Tinggi", "stage": 0,
  "due": 0, "first": null,
  "parts": { "Urgensi kebutuhan": 30, "Kejelasan anggaran": 25, "...": 0 },
  "acts": [{ "id": 1, "t": 0, "jenis": "Email", "cat": "...", "by": "Nama", "rem": 0, "done": false }],
  "hist": [{ "t": 0, "dari": "Baru", "ke": "Dikualifikasi", "by": "Nama" }],
  "file": "nama-berkas.pdf",
  "files": [{ "id": 1, "nama": "nama-berkas.pdf", "tipe": "pdf", "kb": 120, "internal": false, "by": "", "t": 0 }]
}
```
`due` = batas SLA; `first` = waktu respons pertama (null jika belum direspons), diisi sekali saat klien pertama kali dihubungi: aktivitas `Email`, `Telepon / WhatsApp`, atau `Rapat` dicatat, atau email dari CRM berstatus `terkirim`. Pindah tahap, aktivitas `Catatan`, dan email yang gagal atau hanya tersimpan tidak dihitung. `telepon` = string kosong bila tidak ada; `rem` = waktu pengingat (0 = tidak ada).

#### `GET /api/changes`
`{ "versi": "120.5775" }`. Pemeriksaan ringan untuk pembaruan otomatis: CRM memanggilnya tiap 30 detik saat tab terbuka, dan mengambil `/api/state` lagi hanya bila `versi` berbeda.

#### Aksi prospek
| Method | Path | Peran | Body | Response |
|---|---|---|---|---|
| POST | `/api/leads` | manajer, pic | field seperti inquiry (JSON) + `sumber` | `{ no }` (input manual dari email/WA) |
| PUT | `/api/leads/:no` | manajer, pic pemilik | `{ nilai_estimasi?, perkiraan_closing? }` (YYYY-MM-DD; nilai di bawah 1 triliun; `null` atau kosong = dihapus) | `{ ok }` |
| POST | `/api/leads/:no/stage` | manajer, pic pemilik | `{ to: 0-4, hasil?, alasan_kalah?, nilai_estimasi? }` | `{ ok }` (409 jika sudah selesai) |
| POST | `/api/leads/:no/pic` | manajer | `{ pic_id }` (null = lepas) | `{ ok }` |
| POST | `/api/leads/:no/activities` | manajer, pic pemilik | `{ jenis, catatan, pengingat? }` | `{ ok }` |
| POST | `/api/leads/:no/activities/:aid/done` | manajer, pic pemilik | - | `{ ok }` |
| PUT | `/api/leads/:no/activities/:aid` | manajer, pic pemilik | `{ catatan?, pengingat?, selesai? }`, hanya tugas (aktivitas berpengingat) | `{ ok }` (404 bila bukan tugas) |
| DELETE | `/api/leads/:no/activities/:aid` | manajer, pic pemilik | - | `{ ok }`; untuk Email/Telepon/Rapat hanya pengingatnya yang dihapus, catatan kontaknya tetap |
| POST | `/api/leads/:no/email` | manajer, pic pemilik | `{ subjek, isi }` | `{ status }` (terkirim / dicatat di outbox) |
| GET | `/api/leads/:no/messages` | semua yang login (PIC: miliknya) | - | `{ items:[{pengirim,isi,waktu}] }` |
| POST | `/api/leads/:no/messages` | manajer, pic pemilik, admin | `{ isi }` (1-2000 karakter) | `{ ok: true, pesan }` (tampil di portal status) |
| GET | `/api/leads/:no/file` | semua yang login (PIC: miliknya) | - | unduhan dokumen pertama |
| GET | `/api/leads/:no/files/:fid` | semua yang login (PIC: miliknya) | - | unduhan dokumen |
| POST | `/api/leads/:no/files` | manajer, pic pemilik | multipart `dokumen` (PDF/DOCX, maks 4 MB, 20 dokumen per tiket) | `{ id }` (201), tersimpan sebagai `internal` |
| PUT | `/api/leads/:no/files/:fid` | manajer, pic pemilik | multipart `nama?`, `dokumen?` | `{ ok }` |
| DELETE | `/api/leads/:no/files/:fid` | manajer, pic pemilik | - | `{ ok }` |
| GET | `/api/leads/:no/legal` | semua yang login (PIC: miliknya) | - | `{ items }` checklist legal |
| PUT | `/api/leads/:no/legal` | manajer, pic pemilik | `{ items:[{komponen,status,catatan?}] }` | `{ items }` |
| DELETE | `/api/leads/:no` | manajer | `{ mode:"anonimkan"|"hapus", alasan? }` | `{ ok }` |
| GET | `/api/export.csv` | semua yang login (PIC: prospek miliknya) | - | unduhan CSV |

**Email otomatis ke klien** (hanya tiket dari formulir web yang kode aksesnya masih berlaku): tiket diterima, tahapan maju (sekali per tahapan), dan pesan baru dari tim. `POST .../stage` dan `POST .../messages` menyertakan `email` berisi status kirimnya. Kegagalan email tidak membatalkan aksi. Semua email ke klien memakai desain kartu dari `backend/email.js` (HTML dengan logo tertanam, plus versi teks biasa). Dokumen `internal` tidak muncul di `/api/status`.

#### Pengaturan & pengguna (manajer)
| Method | Path | Body | Response |
|---|---|---|---|
| PUT | `/api/config` | `{ cfg: Config, recalc?: boolean }` | `{ ok }` |
| POST | `/api/users` | `{ nama, email, peran, password }` (password ≥ 10 karakter) | `{ ok }` |
| POST | `/api/users/:id/toggle` | – | `{ ok }` (aktif/nonaktif) |

**Bentuk `Config` (saat ini):**
```json
{
  "tgt": { "Dalam 1 bulan": 25, "1 sampai 3 bulan": 15, "Lebih dari 3 bulan": 5 },
  "ang": { "Di atas Rp500 juta": 25, "Rp100 juta sampai Rp500 juta": 15, "Di bawah Rp100 juta": 8, "": 0 },
  "jenis": { "BUMN": 40, "Swasta": 25, "BUMD": 20, "Pemda": 20, "Kementerian": 20 },
  "volHighMin": 10000, "volHighPts": 10, "volMidMin": 1000, "volMidPts": 5, "volLowPts": 0,
  "ketStrongMin": 80, "ketMin": 80, "ketShortMin": 0,
  "ketPts": 10, "ketStrongPts": 10, "ketShortPts": 0,
  "katHigh": 10, "katLow": 5, "katOther": 5,
  "hi": 70, "mid": 40,
  "sla": { "Tinggi": 2, "Sedang": 8, "Rendah": 16 }
}
```
SLA dalam **jam kerja** (Senin–Jumat 09.00–17.00). Skor total dihitung dari komponen Tabel 8 dan di-cap 100.

---

#### Klien & kontak (P3)
| Method | Path | Peran | Body/Query | Response |
|---|---|---|---|---|
| GET | `/api/clients` | login | - | `{ items:[{id,nama,jenis,alamat,kota,bidangUsaha,situsWeb,jumlah_inquiry,inquiry_terakhir}] }` |
| GET | `/api/clients/:id` | login | - | profil + `leads[]` + `contacts[]` + `kontakTerbatas` (`true` dan `contacts` kosong bila PIC tidak menangani klien ini) |
| PUT | `/api/clients/:id` | manajer | `{nama_instansi?,jenis_instansi?,alamat?,kota?,bidang_usaha?,situs_web?}` | profil klien |
| GET | `/api/clients/:id/contacts` | login (PIC dibatasi) | - | `{ items }` |
| POST | `/api/clients/:id/contacts` | manajer/pic akses | `{nama,jabatan?,email?,telepon?,utama?}` | kontak (201) |
| DELETE | `/api/contacts/:id` | manajer/pic akses | - | `{ ok }` |
| POST | `/api/clients/merge` | manajer | `{ targetId, sourceId }` | `{ ok, targetId, sourceId }` |

#### Dashboard/laporan
`GET /api/dashboard?hari=30|90|365` (manajer dan admin; tanpa `hari` = semua) dihitung dari prospek yang **masuk** pada periode itu. Mengembalikan `summary` (+ `winRate`, `nilai_menang`, `nilai_berjalan` untuk prospek yang belum ditutup, `tanpa_nilai`), `funnel`, `byCat`, `byPrio`, `conversionByCat`, `topLoseReasons`, `byPic`, `bySource`.

## B. Catatan
- Endpoint yang sebelumnya "usulan" sudah banyak diimplementasikan (options, leads list/detail, dashboard, clients, reminders, status lampiran/pesan, captcha, legal checklist, kontak, merge klien, nilai estimasi/perkiraan closing).
- Frontend React CRM masih memakai sebagian mock/endpoints lama; sinkronisasi kontrak menyusul.
