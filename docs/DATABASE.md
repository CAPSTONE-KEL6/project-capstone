# Database PostgreSQL

Skema database CRM-lite dan akun staf PT Indo Buana Berkah. Sumber kebenaran ada di
`backend/db/migrations/`; dokumen ini ringkasannya.

| Berkas | Isi |
|---|---|
| `001_skema_awal.sql` | 14 tabel, indeks, trigger `diperbarui_pada`, fungsi `epoch_ms()`, 3 view |
| `002_data_referensi.sql` | Tahapan pipeline, 9 kategori layanan, aturan skor v2, aturan prioritas dan SLA |
| `003_peningkatan_crm_keamanan.sql` | Hasil deal/nilai estimasi, notifikasi, rate-limit/login lock persisten |
| `004_scoring_volume_pesan_tiket.sql` | `volume` inquiry, `ticket_messages`, bobot volume/scoring Tabel 8 |
| `005_p2_legal_retensi_kontak.sql` | Kedaluwarsa kode status, anonimisasi/retensi UU PDP, `retensi_catatan`, `contacts`, `legal_checklist`, `captcha_challenges`, batas PDF/DOCX |
| `006_p3_client_profile_closing_merge.sql` | Profil klien B2B (`alamat/kota/bidang_usaha/situs_web`), `perkiraan_closing`, view diperbarui |
| `seeds/akun-demo.sql` | Akun dummy (Owner, Manajer, 2 PIC) dengan password tetap, di-hash bcrypt oleh `pgcrypto` |

Migrasi dijalankan otomatis oleh `npm start`, atau manual dengan `npm run db:migrate`. Yang sudah jalan
dicatat di `schema_migrations`, dan kunci `pg_advisory_lock` mencegah dua server menjalankan migrasi bersamaan.
Perubahan skema berikutnya ditulis sebagai berkas baru (`003_....sql`), jangan mengubah berkas lama.

## Relasi (ERD)

```mermaid
erDiagram
  users ||--o{ sessions : "masuk"
  users ||--o{ leads : "PIC"
  users ||--o{ stage_history : "mengubah"
  users ||--o{ activities : "mencatat"
  users ||--o{ audit_log : "pelaku"
  clients ||--o{ inquiries : "mengajukan"
  service_categories ||--o{ inquiries : "kategori"
  inquiries ||--|| leads : "menjadi prospek"
  inquiries ||--o{ attachments : "lampiran"
  leads ||--o{ stage_history : "riwayat"
  leads ||--o{ activities : "aktivitas"
  priority_rules ||--o{ leads : "prioritas + SLA"
  pipeline_stages ||--o{ leads : "tahapan"
```

## Tabel

### Akun staf
| Tabel | Isi | Catatan |
|---|---|---|
| `users` | Nama, email, `password_hash` (bcrypt), peran, aktif, login terakhir | Peran `admin` (Owner, hanya baca), `manajer`, `pic`. Email unik tanpa membedakan huruf besar kecil |
| `sessions` | Sesi login (hash SHA-256 token cookie), kedaluwarsa 8 jam, IP | Terhapus otomatis bila pengguna dihapus |

### Pengaturan (bisa diubah manajer)
| Tabel | Isi |
|---|---|
| `service_categories` | Kategori layanan untuk formulir, `kelompok_skor` (`tinggi`, `rendah`, `lainnya`), urutan, aktif. Kategori nonaktif ditolak server |
| `scoring_rules` | Poin per komponen: target mulai, anggaran, panjang keterangan, kelompok kategori |
| `priority_rules` | Skor minimum dan SLA (jam kerja) untuk `Tinggi`, `Sedang`, `Rendah` |
| `pipeline_stages` | `0` Baru, `1` Dikualifikasi, `2` Konsultasi, `3` Penawaran, `4` Selesai (final) |

`GET /api/state` dan `PUT /api/config` tetap memakai bentuk `Config` di `API.md`; server menyusunnya dari
`scoring_rules` dan `priority_rules`.

### Data CRM
| Tabel | Isi |
|---|---|
| `clients` | Profil instansi B2B (nama unik, jenis BUMN/BUMD/Swasta/Pemda/Kementerian, alamat, kota, bidang usaha, situs web). Satu instansi bisa punya banyak inquiry; klien ganda bisa digabung |
| `contacts` | Kontak per klien (nama, jabatan, email, telepon, utama). Satu klien bisa punya beberapa kontak; kontak utama inquiry ikut dibuat otomatis |
| `inquiries` | Isi formulir: nomor tiket `IBB-YYMM-NNNN`, kontak, kategori, target, anggaran, volume, keterangan, jadwal, persetujuan UU PDP + waktu, sumber, hash kode akses, `kode_kedaluwarsa`, penanda anonimisasi/penghapusan/retensi. Data pribadi dianonimkan otomatis 1 tahun setelah prospek diterima/ditolak (`RETENTION_DAYS`, bawaan 365) |
| `attachments` | Dokumen tiket PDF/DOCX beserta isinya (`isi`), nama, tipe, ukuran, `oleh`, dan `internal` (diunggah staf, tidak tampil ke klien) |
| `leads` | Prospek dari tiap inquiry: PIC, skor, prioritas, tahapan, batas SLA, respons pertama, rincian skor (`jsonb`), hasil (`menang`/`kalah`, tampil sebagai Diterima/Ditolak), alasan ditolak (`alasan_kalah`), `nilai_estimasi`, `perkiraan_closing` |
| `legal_checklist` | Checklist kelengkapan legal per inquiry (akta/NIB/NPWP/SPPKP/penawaran/kontrak) + status/catatan |
| `ticket_messages` | Pesan tim untuk portal status tiket |
| `stage_history` | Riwayat perpindahan tahapan, siapa dan kapan |
| `activities` | Catatan PIC (email, telepon/WA, rapat, catatan) dan pengingat |
| `audit_log` | Jejak aksi staf (login, ubah tahapan, ubah pengaturan, kelola pengguna, buka detail, ekspor, anonimisasi/hapus) |
| `outbox` | Salinan setiap email yang dikirim atau dicatat (bila SMTP belum diisi) |
| `captcha_challenges` | Challenge captcha sekali pakai (hash jawaban, kedaluwarsa, dipakai_pada) |

Menghapus satu baris `inquiries` ikut menghapus prospek, riwayat, aktivitas, dan data lampirannya
(untuk permintaan penghapusan data pribadi). Berkas lampiran di `data/uploads/` dihapus manual.

## View untuk laporan
| View | Isi |
|---|---|
| `v_prospek` | Satu baris per prospek lengkap dengan instansi, kategori, PIC, tahapan, dan `status_sla` (`Dalam SLA`, `Melewati SLA`, `Terpenuhi`, `Terlambat direspons`) |
| `v_profil_klien` | Per instansi: jumlah inquiry, inquiry pertama dan terakhir |
| `v_ringkasan_dashboard` | Total prospek, baru, selesai, melewati SLA, rata-rata jam sampai respons pertama |

Contoh: `select * from v_ringkasan_dashboard;` atau
`select nomor_tiket, nama_instansi, prioritas, status_sla from v_prospek where status_sla = 'Melewati SLA';`

## Waktu
Semua kolom waktu bertipe `timestamptz`. API tetap mengirim waktu sebagai milidetik epoch (fungsi `epoch_ms()`),
jadi frontend tidak perlu berubah. Jam kerja SLA mengikuti zona waktu proses Node (`TZ=Asia/Jakarta`).
