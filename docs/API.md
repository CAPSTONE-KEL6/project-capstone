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
| Jenis instansi | `BUMN`, `Swasta`, `BUMD` |
| Kategori (tabel `service_categories`) | `Pengembangan Perangkat Lunak`, `Pengadaan Hardware & Software`, `IT Infrastructure`, `Solusi IoT`, `IT Professional Staffing`, `Networking & Security`, `Kartu dan Chip Uang Elektronik`, `Produk Prabayar`, `Lainnya` |
| Target mulai | `Dalam 1 bulan`, `1 sampai 3 bulan`, `Lebih dari 3 bulan` |
| Anggaran | `""` (belum ditentukan), `Di bawah Rp100 juta`, `Rp100 juta sampai Rp500 juta`, `Di atas Rp500 juta` |
| Jadwal | `""`, `Kamis, 10.00 WIB`, `Kamis, 14.00 WIB`, `Jumat, 09.30 WIB` |
| Sumber | `Formulir web`, `Email`, `WhatsApp`, `Telepon`, `Referral`, `Lainnya` |
| Jenis aktivitas | `Email`, `Telepon / WhatsApp`, `Rapat`, `Catatan` |
| Peran | `admin` (Owner, hanya baca), `manajer` (mengelola semua), `pic` (hanya prospek miliknya) |
| Tahapan (indeks) | `0` Baru, `1` Dikualifikasi, `2` Konsultasi, `3` Penawaran, `4` Selesai (proposal: Won/Lost, lihat PRD §11) |
| Prioritas | `Tinggi`, `Sedang`, `Rendah` |

---

## A. Endpoint yang sudah ada

### Publik

#### `POST /api/inquiries`
Kirim formulir inquiry. **multipart/form-data**. Rate limit 10 per jam per IP.

| Field | Wajib | Catatan |
|---|---|---|
| `nama`, `email`, `instansi`, `jenis`, `kategori`, `target`, `keterangan` | Ya | |
| `anggaran`, `jadwal` | Tidak | string kosong jika tidak dipilih |
| `volume` | Tidak | bilangan bulat ≥ 0 (jumlah kartu/chip dll.); kosong = 0 poin |
| `persetujuan` | Ya | harus string `"true"` |
| `lampiran` | Tidak | 1 berkas, maks. 5 MB, PDF/DOC/DOCX/XLS/XLSX |
| `website` | **Jangan diisi** | honeypot anti-bot, sembunyikan dari pengguna |

Response: `{ "no": "IBB-2611-0001", "kode": "A1B2C3D4E5" }`. Tampilkan keduanya ke pengguna dan minta mereka menyimpannya.

#### `GET /api/status?no=...&kode=...`
Cek status tiket. Rate limit 30 per 10 menit.
Response: `{ no, kat, created, stage, jadwal, lampiran, pesan }`, dengan `lampiran: [{ nama, tipe, ukuran_kb }]` dan `pesan: [{ pengirim, isi, waktu }]` (FR-10). 404 jika tiket/kode salah.

#### `GET /api/options`
Publik. Response: `{ kategori: [string], jenis: [string], tgt: [string], ang: [string], jadwal: [string], sumber: [string], jenisAktivitas: [string], hasil: [string] }`.

```
{
  "kategori": ["Pengembangan Perangkat Lunak", "..."],
  "jenis": ["BUMN", "Swasta", "BUMD"]
}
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
  "me":    { "id": 1, "nama": "...", "email": "...", "peran": "manajer" },
  "leads": [Lead],
  "logs":  [{ "t": 0, "u": "pengguna", "a": "aksi", "d": "rincian", "no": "tiket" }],
  "cfg":   Config,
  "users": [{ "id": 1, "nama": "...", "email": "...", "peran": "pic", "aktif": 1 }]
}
```
PIC hanya menerima lead miliknya dan `logs` kosong. Selain manajer, `users` hanya berisi daftar PIC aktif. Peran `admin` (Owner) hanya membaca: melihat semua prospek dan log audit tanpa bisa mengubah.

**Bentuk `Lead`:**
```json
{
  "no": "IBB-2611-0001", "nama": "Kontak", "email": "x@y.co.id",
  "instansi": "PT ...", "jenis": "BUMN", "kat": "Solusi IoT",
  "tgt": "Dalam 1 bulan", "ang": "Di atas Rp500 juta", "ket": "...",
  "jadwal": "", "src": "Formulir web", "created": 0,
  "picId": 2, "pic": "Nama PIC",
  "skor": 85, "prio": "Tinggi", "stage": 0,
  "due": 0, "first": null,
  "parts": { "Urgensi kebutuhan": 30, "Kejelasan anggaran": 25, "...": 0 },
  "acts": [{ "id": 1, "t": 0, "jenis": "Email", "cat": "...", "by": "Nama", "rem": 0, "done": false }],
  "hist": [{ "t": 0, "dari": "Baru", "ke": "Dikualifikasi", "by": "Nama" }],
  "file": "nama-berkas.pdf"
}
```
`due` = batas SLA; `first` = waktu respons pertama (null jika belum direspons); `rem` = waktu pengingat (0 = tidak ada).

#### Aksi prospek
| Method | Path | Peran | Body | Response |
|---|---|---|---|---|
| POST | `/api/leads` | manajer, pic | field seperti inquiry (JSON) + `sumber` | `{ no }` (input manual dari email/WA) |
| POST | `/api/leads/:no/stage` | manajer, pic pemilik | `{ to: 0-4 }` | `{ ok }` (409 jika sudah selesai) |
| POST | `/api/leads/:no/pic` | manajer | `{ pic_id }` (null = lepas) | `{ ok }` |
| POST | `/api/leads/:no/activities` | manajer, pic pemilik | `{ jenis, catatan, pengingat? }` | `{ ok }` |
| POST | `/api/leads/:no/activities/:aid/done` | manajer, pic pemilik | – | `{ ok }` |
| POST | `/api/leads/:no/email` | manajer, pic pemilik | `{ subjek, isi }` | `{ status }` (terkirim / dicatat di outbox) |
| POST | `/api/leads/:no/messages` | manajer, pic pemilik, admin | `{ isi }` (1–2000 karakter) | `{ ok: true, pesan }` (tampil di portal status) |
| GET | `/api/leads/:no/file` | semua yang login | – | unduhan berkas |
| GET | `/api/export.csv` | semua yang login | – | unduhan CSV |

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
  "jenis": { "BUMN": 40, "Swasta": 25, "BUMD": 20 },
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

## B. Usulan endpoint tambahan (untuk disepakati dengan fullstack)

Belum ada di kode. Frontend React akan memakai data contoh (mock) dengan bentuk di bawah sampai endpoint tersedia.

| Method | Path | Tujuan | Alasan |
|---|---|---|---|
| GET | `/api/options` | Semua daftar pilihan (enum di atas) | Agar form tidak meng-hardcode pilihan; mendukung NFR-08 (kategori dapat dikonfigurasi) |
| GET | `/api/leads?q=&prio=&stage=&pic=&kat=` | Daftar prospek dengan filter & pencarian di server | `/api/state` memuat semua data sekaligus; berat jika data banyak (NFR-05) |
| GET | `/api/leads/:no` | Detail satu prospek | Halaman detail bisa dibuka langsung lewat URL |
| GET | `/api/dashboard` | Statistik siap pakai: total, per kategori, funnel, konversi, rata-rata waktu respons, jumlah lewat/mendekati SLA | FR-07, FR-16; angka konsisten dengan TC-19 |
| GET | `/api/clients`, `/api/clients/:id` | Profil klien + daftar inquiry-nya | FR-15 |
| GET | `/api/reminders` | Pengingat milik pengguna yang jatuh tempo | FR-14 |
| POST | `/api/leads/:no/stage` (ubah) | Tambah `{ hasil: "won"\|"lost", alasan }` untuk tahap akhir | FR-13: Won/Lost + alasan Lost wajib |
| GET | `/api/status` (ubah) | Tambah `lampiran` dan `pesan` terakhir dari tim | FR-10 |

Bentuk response tambahan di atas akan ditulis di sini setelah disepakati.
