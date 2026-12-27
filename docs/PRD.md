# PRD: Website Company Profile & CRM-lite PT Indo Buana Berkah

> **Sumber:** Proposal Capstone Kelompok 6 (Telkom University, 2026/2027), file `Kelompok 6 - Proposal Capstone Project.pdf` di luar repo.
> PRD ini adalah ringkasan resmi untuk tim dan AI. **Tidak perlu membaca PDF lagi**; jika ada yang berubah, perbarui dokumen ini.
> Terakhir diperbarui: 2026-11-27.

---

## 1. Ringkasan

PT Indo Buana Berkah (IBB) adalah perusahaan TI (berdiri 2020) yang menyediakan pengembangan perangkat lunak, pengadaan hardware & software, solusi IoT, tenaga profesional TI, produk prabayar (TapCash, Mandiri e-Money), dan chip kartu uang elektronik. Kliennya BUMN dan swasta.

**Masalah:** IBB belum punya media resmi yang menyajikan profil dan layanan secara terpadu. Permintaan calon klien masuk lewat email/WhatsApp, **tidak dicatat sama sekali**, ditangani satu orang admin, dan diprioritaskan hanya berdasarkan urutan masuk. Akibatnya tidak ada data konversi, SLA, atau riwayat tindak lanjut.

**Solusi (Alternatif C, terpilih):** satu aplikasi web yang menggabungkan:

1. **Website company profile interaktif**: profil, sejarah, layanan, produk, mitra, kontak.
2. **Formulir inquiry + portal status ringan**: calon klien mengirim kebutuhan (plus lampiran KAK/TOR) dan memantau status lewat nomor tiket + kode akses, tanpa akun.
3. **Modul CRM-lite**: lead scoring berbasis aturan, SLA, pipeline, penugasan PIC, aktivitas & pengingat, profil klien.
4. **Dashboard analitik**: jumlah prospek, funnel, konversi, waktu respons, kategori diminati, prospek mendekati/melewati SLA.

## 2. Stack teknologi (keputusan tim)

| Lapisan | Pilihan | Catatan |
|---|---|---|
| Frontend | **React** (Vite) di folder `frontend/` | Wajib memakai design system di `frontend/src/design-system/` |
| Backend | Node.js + Express (`backend/server.js`, `backend/lib.js`) | Dipegang agent/anggota fullstack |
| Database | **PostgreSQL** | Sudah dipakai di backend (migrasi SQL di `backend/db/migrations/`, lihat `docs/DATABASE.md`) |
| Email | SMTP via Nodemailer | Tanpa SMTP, email hanya dicatat di tabel `outbox` |
| Hosting | Wajib HTTPS + layanan email | Teknologi open source / gratis (batasan ekonomi) |

Proposal hanya mensyaratkan "framework yang disepakati tim, basis data relasional, dan hosting yang mendukung HTTPS serta layanan email" (Bab 3.4.1).

## 3. Pengguna dan peran

| Aktor | Akses | Yang dilakukan |
|---|---|---|
| **Calon klien / pengunjung** | Publik, tanpa akun | Membaca profil, layanan, produk; mengirim inquiry; cek status tiket |
| **Administrator** | Semua | Menugaskan PIC, mengubah tahapan, mengatur bobot skor & SLA, kelola pengguna, log audit |
| **PIC penjualan** | Melihat dashboard, pipeline, dan semua prospek; hanya mengubah prospek yang ditugaskan kepadanya. Tugas, aktivitas, dan riwayat tahapan prospek PIC lain bisa dibaca; kontak, dokumen, dan pesannya disembunyikan | Ubah tahapan, catat aktivitas & pengingat, kirim email. Menu Tugas hanya berisi tugasnya sendiri; Manajer dan Owner melihat tugas semua PIC |
| **Manajer** | Baca saja | Melihat seluruh prospek, dashboard, log audit |

Struktur organisasi IBB (hasil wawancara): General Manager mengoordinasikan Product Manager (delivery), Sales/Marketing Supervisor (alur permintaan hingga pemesanan), dan Tim Sales (proposal, presentasi, follow-up).

## 4. Halaman (sitemap)

**Publik**
- Beranda: perkenalan, nilai layanan, 2 CTA ("Ajukan Kebutuhan" & "Lihat Layanan")
- Profil / Tentang Kami: sejarah, visi-misi (tidak berubah), kompetensi
- Layanan: kategori layanan
- Produk: TapCash, Mandiri e-Money, chip kartu uang elektronik, katalog software (PDP, LMS, ESB), plus alur pengadaan dan alur khusus chip
- Mitra / Pengalaman: semua mitra dari situs lama (Kementerian Sosial RI, Pupuk Sriwidjaja, Pupuk Kujang, Bayer Indonesia, Asuransi Jasindo, HIPMI Banten, Bina Tani Lestari, Koperasi Condong Garut Sejahtera, PT PNRI, PT Cardsindo Tiga Perkasa, PT Maha Properti Indonesia (M-Pro), PT Pura Barutama)
- Kontak
- Kebijakan Privasi
- Formulir Inquiry
- Cek Status Tiket (nomor tiket + kode akses)

**Internal (CRM, wajib login)**
- Login
- Dashboard analitik
- Daftar inquiry / prospek (cari, filter, ekspor CSV)
- Papan pipeline (kanban)
- Detail prospek: skor, SLA, riwayat tahapan, aktivitas, lampiran, balas email
- Aktivitas & pengingat
- Nilai estimasi, target closing, pesan ke klien, dan checklist dokumen legal di detail prospek
- Laporan: tingkat diterima, nilai, alasan ditolak, kinerja PIC (Manajer dan Owner)
- Profil klien (semua inquiry dari satu instansi), kontak, dan penggabungan klien dobel
- Ganti password sendiri
- Pengaturan: bobot skor, batas SLA, kelola pengguna, log audit

Logo memakai **logo lama** perusahaan (hasil wawancara).

## 5. Kebutuhan fungsional (FR)

| ID | Kebutuhan | Deskripsi |
|---|---|---|
| FR-01 | Company profile | Menampilkan profil, sejarah, visi, kompetensi, dan kontak |
| FR-02 | Layanan & produk | Kategori: software, hardware, IoT, tenaga profesional TI, prabayar, chip kartu |
| FR-03 | Mitra | Pengalaman, sektor klien, dan partner yang telah disetujui |
| FR-04 | Formulir pemesanan B2B | Nama, email, asal instansi, kategori layanan, keterangan kebutuhan |
| FR-05 | Autentikasi | Admin, PIC, dan manajer login untuk mengakses data & dashboard |
| FR-06 | Pengelolaan inquiry | Lihat detail, cari, filter, perbarui tahapan |
| FR-07 | Dashboard monitoring | Total inquiry, jumlah per kategori, status penanganan, permintaan terbaru |
| FR-08 | Tindak lanjut email | Menyiapkan balasan ke email pemohon dan mencatat status "telah ditanggapi" |
| FR-09 | Unggah dokumen | Lampiran KAK/TOR (PDF/DOCX, maks. 4 MB) dan tanggal konsultasi |
| FR-10 | Tautan status tiket | Nomor tiket + tautan status tanpa akun: tahapan, jadwal, lampiran, pesan dari tim |
| FR-11 | Lead scoring | Skor 0–100 berbasis aturan, diklasifikasikan Tinggi / Sedang / Rendah |
| FR-12 | SLA & penanda terlambat | Batas respons pertama per prioritas; tandai yang mendekati/melewati batas |
| FR-13 | Pipeline & PIC | Admin menugaskan PIC; tahapan Baru sampai Diterima/Ditolak tercatat waktu & pelaku; **alasan ditolak wajib** |
| FR-14 | Aktivitas & pengingat | PIC mencatat interaksi dan menjadwalkan pengingat; tugas bisa ditambah, diubah, diselesaikan, dan dihapus; dokumen tiket bisa diunggah, diganti, dan dihapus |
| FR-15 | Profil klien | Seluruh inquiry dari satu instansi dikelompokkan dalam satu profil |
| FR-16 | Analitik CRM | Funnel, konversi, waktu respons rata-rata, prospek melewati SLA |

### Isi formulir inquiry

| Field | Wajib | Pilihan / aturan |
|---|---|---|
| Nama lengkap | Ya | maks. 100 karakter |
| Email | Ya | format valid |
| Nomor telepon / WhatsApp | Opsional | 8 sampai 15 angka |
| Asal instansi | Ya | maks. 150 karakter |
| Jenis instansi | Ya | BUMN, Swasta, BUMD, Pemda, Kementerian |
| Kategori layanan | Ya | lihat daftar di `docs/API.md` |
| Target waktu mulai | Ya | Dalam 1 bulan / 1 sampai 3 bulan / Lebih dari 3 bulan |
| Perkiraan anggaran | Opsional | Di bawah Rp100 juta / Rp100–500 juta / Di atas Rp500 juta |
| Keterangan kebutuhan | Ya | minimal 80 karakter disarankan (memengaruhi skor) |
| Lampiran KAK/TOR | Opsional | maks. 4 MB |
| Jadwal konsultasi | Opsional | tanggal dd/mm/yy, belum lewat |
| Persetujuan penggunaan data | **Ya** | checkbox eksplisit (UU PDP) |

Prinsip: kolom wajib dibatasi; anggaran, lampiran, dan jadwal opsional (Tabel 12 proposal). **Skor prioritas tidak pernah ditampilkan ke pengunjung.**

## 6. Aturan lead scoring & SLA (versi proposal)

| Komponen | Kriteria | Skor |
|---|---|---|
| Jenis instansi | BUMN / Swasta / BUMD / Pemda / Kementerian | 40 / 25 / 20 / 20 / 20 |
| Target waktu mulai | ≤1 bulan / 1–3 bulan / >3 bulan | 25 / 15 / 5 |
| Perkiraan anggaran | >Rp500 jt / Rp100–500 jt / <Rp100 jt / belum ditentukan | 25 / 15 / 8 / 0 |
| Kategori layanan | Software, IoT, tenaga profesional TI, hardware / prabayar atau chip | 10 / 5 |
| Kelengkapan keterangan | ≥80 karakter / lainnya | 10 / 0 |
| **Total maksimum** | | **100** |

| Prioritas | Rentang skor | SLA respons pertama |
|---|---|---|
| Tinggi | 70–100 | 2 jam kerja |
| Sedang | 40–69 | 1 hari kerja |
| Rendah | 0–39 | 2 hari kerja |

Respons pertama dihitung saat klien benar-benar dihubungi: email dari CRM terkirim, atau staf mencatat aktivitas Email, Telepon / WhatsApp, atau Rapat. Menggeser kartu dan catatan internal tidak dihitung.

Jam kerja: Senin–Jumat 09.00–17.00. Bobot dan batas SLA **harus bisa diubah admin tanpa mengubah kode** (NFR-08).

**Tahapan pipeline:** Baru → Dikualifikasi → Konsultasi → Penawaran → Diterima / Ditolak (di proposal: Won / Lost).

## 7. Kebutuhan non-fungsional (NFR)

| ID | Aspek | Target |
|---|---|---|
| NFR-01 | Usability | Navigasi, konten, formulir, dan dashboard mudah dipahami |
| NFR-02 | Responsif & aksesibel | Desktop + seluler (uji di 375, 768, 1280 px, tanpa gulir horizontal); HTML semantik; kontras **WCAG 2.2** |
| NFR-03 | Keamanan & privasi | HTTPS, autentikasi, validasi, hash password, proteksi sesi, pembatasan akses (OWASP ASVS, UU PDP No. 27/2022) |
| NFR-04 | Integritas data | Data inquiry, kategori, status konsisten dan bertimestamp |
| NFR-05 | Performa | Halaman publik ≤ 3 detik, dashboard ≤ 5 detik di koneksi 4G |
| NFR-06 | Maintainability | Konten, kategori, konfigurasi email, data admin terdokumentasi |
| NFR-07 | Auditability | Perubahan tahapan dan akses data tercatat (waktu + pelaku) |
| NFR-08 | Configurability | Bobot skor, SLA, kategori layanan dapat diubah admin |

Standar UI: **ISO 9241-210** (human-centred design) dan **WCAG 2.2**.

## 8. Keamanan (Tabel 13 proposal)

- Login dengan peran, perlindungan sesi, dan pembatasan percobaan login (dikunci setelah 5 kali gagal)
- Password di-hash
- Validasi sisi server, kueri berparameter, output di-encode (cegah XSS/injeksi)
- Unggahan: batas tipe dan 4 MB, nama acak, disimpan di database
- Tautan status: token acak panjang, tanpa data sensitif di URL
- Persetujuan eksplisit, retensi data 1 tahun setelah prospek diterima/ditolak (keputusan 2026-12-25), dan mekanisme penghapusan (UU PDP)
- Anti-spam formulir: captcha (proposal) atau honeypot, ditambah rate limit

## 9. Di luar ruang lingkup

Payment gateway, keranjang belanja, transaksi pembayaran, e-signature, manajemen proyek klien, akuntansi, **akun klien**, live chat, WhatsApp API, integrasi CRM komersial atau ERP. Negosiasi, proposal, dan kontrak berlangsung di luar sistem.

## 10. Kriteria penerimaan

**Black Box Testing (TC-01 s.d. TC-21)**, ringkasan:
- TC-01/02: semua menu terbuka; layout responsif di 375/768/1280 px, menu hamburger di layar kecil
- TC-03/04/05: kolom wajib kosong, email salah, atau persetujuan tidak dicentang menghasilkan pesan validasi dan data tidak terkirim
- TC-06: formulir valid menampilkan nomor tiket (format `IBB-YYMM-NNNN`) dan kode akses, lalu email konfirmasi terkirim
- TC-07/08: berkas .exe atau >4 MB ditolak; PDF <4 MB diterima
- TC-09: BUMN, ≤1 bulan, >Rp500 jt, software, keterangan ≥80 karakter menghasilkan **skor 100, Tinggi, SLA 2 jam kerja**
- TC-10: Swasta, >3 bulan, anggaran belum ditentukan, prabayar, keterangan singkat menghasilkan **skor 35, Rendah, SLA 2 hari kerja**
- TC-11/12/13: login gagal berulang dibatasi; dashboard tanpa login dialihkan ke login; PIC tidak bisa mengubah prospek milik PIC lain
- TC-14/15/16/17: penugasan PIC, riwayat tahapan, penanda SLA terlambat, aktivitas & pengingat
- TC-18: tautan status valid menampilkan data, sedangkan tautan acak ditolak
- TC-19/20/21: statistik dashboard cocok dengan hitungan manual; filter & cari berfungsi; draf email terisi alamat pemohon

**UAT (UAT-01 s.d. UAT-07):** calon klien membaca profil; mengirim inquiry + TOR; memantau status; admin menugaskan PIC; PIC memperbarui tahapan & aktivitas; manajer membaca funnel/konversi/SLA; admin mengubah bobot skor & SLA.

## 11. Selisih kode saat ini dengan proposal (perlu keputusan PM/fullstack)

| # | Topik | Proposal | Status kode sekarang |
|---|---|---|---|
| 1 | Database | PostgreSQL | Selesai: PostgreSQL, migrasi `001-006` (`docs/DATABASE.md`) |
| 2 | Komponen skor | Jenis instansi + bobot Tabel 8 | Selesai backend: jenis/volume/keterangan/target/anggaran/kategori, cap 100, `scoring_rules/priority_rules` |
| 3 | Tahapan akhir | Won/Lost + alasan Lost wajib | Selesai backend: `hasil menang/kalah`, `alasan_kalah` wajib saat kalah. Di tampilan disebut Diterima/Ditolak sesuai masukan perusahaan |
| 4 | Status tiket | Lampiran, pesan tim, tautan kedaluwarsa | Selesai backend: lampiran+pesan; kode kedaluwarsa -> 410 |
| 5 | Kategori layanan | Dapat dikonfigurasi admin | Selesai: tabel `service_categories`; form React ambil `/api/options` |
| 6 | Aturan skor | Tabel `scoring_rules` | Selesai: `scoring_rules` + `priority_rules`, config API kompatibel |
| 7 | Tipe lampiran | PDF / DOCX | Selesai: hanya PDF/DOCX + magic bytes |
| 8 | Anti-spam | Captcha | Selesai: honeypot + rate limit + captcha sekali pakai |
| 9 | SLA maksimal | Respons <= 24 jam | Perlu keputusan bisnis; teknis jam kerja (Tinggi 2j, Sedang 8j, Rendah 16j) |
| 10 | Indikator manajemen | Stok vs PO, SLA PO, delivery, pembayaran | Di luar ruang lingkup CRM-lite |
| 11 | Frontend | React | Paralel: frontend React ada; CRM internal juga ada di `backend/public` (shell CRM) |
| 12 | Kontak/klien B2B | Beberapa kontak per perusahaan, profil klien lengkap, merge duplikat | Selesai backend dan CRM (menu Klien) |
| 13 | Laporan manajer | Tingkat diterima, konversi kategori, alasan ditolak, kinerja PIC/sumber | Selesai backend dan CRM (menu Laporan) |

## 12. Dokumen terkait

- `docs/API.md`: kontrak API frontend ↔ backend
- `docs/DESIGN.md`: arah visual dan design system
- `README.md`: cara menjalankan backend
