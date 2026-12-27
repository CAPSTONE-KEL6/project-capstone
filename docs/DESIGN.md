# DESIGN.md: Arah Visual PT Indo Buana Berkah

> Sumber arah visual untuk design system dan semua halaman. Dibaca bersama `CLAUDE.md` (aturan) dan skill antislop + unslop (filter).
> Status: **revisi 6, section berwarna** (2026-12-25), lanjutan tema referensi pemilik dengan palet MP076. Diterapkan ke Beranda, Tentang Kami, Produk, dan Layanan; Privasi dan Login hanya memakai token dan komponen bersama. CRM internal (`backend/public/`) memakai palet, font, dan bentuk yang sama, lihat bagian 12.
> Token di `frontend/src/design-system/tokens/`; panduan visual lengkap di `/design-system` saat aplikasi berjalan.
> Aset: logo `frontend/public/brand/logo-ibb.png`, logo mitra `frontend/public/images/partners/`, palet `docs/design-references/color-palette-mp076.jpeg`, kredit foto dan logo di `docs/design-references/photo-credits.md`.

## 1. Identitas dan arah

PT Indo Buana Berkah adalah perusahaan TI Indonesia (berdiri 2020, Jakarta) untuk BUMN, BUMD, dan swasta: perangkat lunak, pengadaan hardware/software, infrastruktur, IoT, tenaga profesional TI, jaringan dan keamanan, serta uang elektronik dan chip kartu.

Arah (format unslop):
- **Produk:** situs profil dan pengajuan kebutuhan untuk pengambil keputusan pengadaan di BUMN dan swasta.
- **Karakter:** tenang, presisi, jernih.
- **Dunia:** gedung perkantoran Jakarta, ruang server, kartu fisik yang dipegang; rasa perangkat Apple (macOS, iPhone): permukaan putih, kaca tipis, gerak halus.
- **Pesan:** IBB memberi solusi TI yang relevan dengan kebutuhan klien, dan memesannya mudah. Software dan layanan TI tampil lebih dulu daripada kartu.
- **Momen:** panel hero gradasi navy ke lime dengan tepi melengkung, empat foto bidang kerja, logo mitra resmi.
- **Tanda khas:** bar navigasi putih yang mengambang saat digulir, kartu putih dalam bingkai (tray), ubin foto berwarna di hero, section berwarna selebar layar, kisi yang menyala mengikuti kursor, dan tulisan "IBB" berwarna palet di dasar footer.

Gaya: pembuka dan penutup bergradasi, section krem diselingi hijau muda, lime, dan biru. Kartu membulat, tombol dan label berbentuk pil, judul Figtree bobot 500 yang rapat, whitespace lega.

Acuan rasa: **metrodata.co.id** (utama), indocyber.co.id, openproject.org. Diambil rasanya (foto nyata, tipografi besar tenang, grid rapi, whitespace seimbang, garis tipis sebagai pemisah), bukan disalin (R-30).

**Teks:** semua teks konten berasal dari situs lama (`backend/public/index.html`), keputusan pemilik 2026-11-30. Beranda boleh memotongnya; halaman detail memakai teks lengkap. Em dash diganti koma.

## 2. Design Read dan dial

- **Situs publik:** company profile B2B. **ENERGY 3 / RHYTHM 3 / MOTION 3**: satu hero gradasi, paling banyak satu section lime dan satu section biru per halaman, satu panel penutup; komposisi isi bervariasi (blok warna, daftar proyek, bento 7/5 berfoto, langkah, split, akordeon).
- **CRM internal:** alat kerja harian. **ENERGY 1 / RHYTHM 1 / MOTION 1**.

## 3. Warna

| Nama | Hex | Peran | Aturan |
|---|---|---|---|
| Praxeti White | `#F6F7ED` | Latar halaman | Dominan |
| Putih | `#FFFFFF` | Permukaan kartu | Di atas latar halaman |
| Bingkai (tray) | `#E6EADB` | Bingkai kartu | Turunan Praxeti White |
| Hijau muda | `#DCEBD2` | Section dan blok berwarna lembut (`--color-surface-mint`) | Turunan Mantis; teks navy |
| Midnight Mirage | `#001F3F` | Teks, judul, hero, kartu gelap | |
| Mantis | `#74C365` | Tombol utama di latar terang (teks navy 7,68:1), garis, penanda selesai | Tidak pernah teks di latar terang (2,16:1) |
| First Colors of Spring | `#DBE64C` | Tombol navbar dan tombol di area gelap, section alur, frasa kunci hero, cincin fokus di latar gelap | Teks navy di atasnya 12,17:1. Tidak pernah teks di latar terang (1,26:1) |
| Picture Book Green | `#00804C` | Teks aksen, tidak dipakai di judul section | 5,01:1 di putih, 4,65:1 di Praxeti White |
| Nuit Blanche | `#1E488F` | Cincin fokus di latar terang, tengah gradasi hero | 8,83:1 di putih |
| Teks sekunder | `#3B4F6B` | Paragraf pengantar | 8,34:1 di putih |
| Teks di navy | `#C2CEDE` | Paragraf di navy | 10,39:1 |
| Bahaya | `#B42318` | Error form | 6,57:1, selalu dengan ikon dan teks |

Gradasi: `--gradient-hero` (navy, biru, hijau, lime; contoh gradasi di gambar palet), `--gradient-page-hero` (pembuka halaman dalam), `--gradient-section-blue` (section biru), `--gradient-closing` (panel penutup dan kontak), `--gradient-panel-dark` (kartu gelap), dan panel visi-misi (biru ke hijau).

## 4. Tipografi

**Figtree** untuk semua teks (permintaan pemilik 2026-12-25); hanya nomor tiket memakai huruf monospace. Bobot 400 (isi), 500 (judul besar, tautan navbar), 600 (judul kartu, tombol).
- Skala: hero 34 sampai 62 px, h2 29 sampai 42 px, h3 20 px, pengantar 16 sampai 18 px, isi 16 px, navbar dan tombol 15 px, keterangan 13 sampai 14 px.
- Hanya judul hero yang memakai satu frasa berwarna (`highlight`). Judul section satu warna.
- Baris teks paling lebar 62 karakter. Kalimat biasa, tanpa label huruf kapital bertracking lebar.
- Angka memakai `tabular-nums`.

## 5. Sistem tata letak (aturan grid dan jarak, wajib)

| Aturan | Nilai |
|---|---|
| Satu skala | Kelipatan 8: `--space-1` 8, `--space-2` 16, `--space-3` 24, `--space-4` 32, `--space-5` 48, `--space-6` 64, `--space-7` 96, `--space-8` 128 |
| Kelompokkan | 8 px di dalam satu kelompok (`--space-group-inner`, `Stack gap="tight"`), 24 px antar kelompok (`--space-group`, `Stack gap="default"`), 32 sampai 48 px judul ke isi (`Stack gap="heading"`), jarak antar section 112 px di desktop dan 80 px di ponsel (`--space-section-top` + `--space-section-bottom`) |
| Satu margin | Semua isi berdiri di tepi container yang sama: lebar isi 1200 px, gutter 16 sampai 32 px, grid 12 kolom mulai 1024 px |
| Padding rata | Kartu dan panel memakai padding yang sama di keempat sisi (`--space-card` 24, `--space-card-large` 32) |
| Ruang jempol | Tombol dan field 48 px (`--control-height`), tombol navbar 44 px (`--control-height-compact`); jarak antar tombol 8 px; target sentuh lain minimal 44 px |
| Preset Grid | `split-5-7` / `split-7-5`, `split-6-6`, `cards-2`, `cards-3`, `cards-4`, `aside-3-9`; halaman tidak menulis kolom sendiri |
| Struktur section | `Section` > `Container` > `Stack gap="heading"` > `SectionHeading` + isi |
| Perataan | Judul rata kiri tanpa label di atasnya. Pengecualian: keterangan baris mitra di beranda, rata tengah. Satu tombol ke halaman detail di kanan judul (`SectionHeading action`) |
| Latar section | `white` / `paper` (krem, bawaan), `mint` (hijau muda), `lime` (cara memesan, alur pengadaan), `blue` (portofolio di beranda, kartu dan chip, outsourcing), `navy`. Dua section berwarna sama tidak berurutan; section berwarna memakai ruang dalam `--space-section-colored` |
| Breakpoint | 768 px (dua kolom), 1024 px (12 kolom, navigasi desktop dan mega menu), 1280 px (footer lima kolom) |

## 6. Pola section (komponen di `design-system/components/`)

| Pola | Komponen | Dipakai di |
|---|---|---|
| Navigasi | `SiteHeader`: transparan di atas hero, bar putih mengambang setelah digulir 8 px, mega menu Produk/Layanan, lembar ponsel | Semua halaman |
| Hero beranda | `HomeHero` + `InteractiveGrid`: teks kiri, `visual` di kanan (empat ubin foto: Software, Infrastruktur, IoT, Kartu & Chip) | Beranda |
| Daftar pekerjaan | `ProjectList` (jenis pekerjaan, klien) | Beranda (software saja), Tentang Kami (semua) |
| Pilihan | `SegmentedControl` (radiogroup, tombol panah) | Produk (alur Kartu, Chip) |
| Kartu berbingkai | `Tray` (putih, tint, gelap) | Beranda, akordeon, formulir |
| Tanya-jawab | `Accordion` bernomor (hanya pertanyaan berjawaban fakta sistem) | Beranda |
| Pembuka halaman | `PageHero`: gradasi bertepi melengkung, teks kiri, satu atau dua foto kanan | Tentang Kami, Produk, Layanan |
| Kartu produk / layanan detail | `FeatureCard` (foto + teks) | Produk; Layanan memakai blok berwarna (foto besar, judul, deskripsi) dengan warna tetap per layanan |
| Split teks + foto | `MediaSplit` | Beranda (profil), Tentang Kami |
| Blok fakta | `FactList` + `CountUp` (hanya fakta dari data situs: 2020, 6 layanan, 3 produk, 12 mitra) | Beranda, Tentang Kami |
| Alur langkah | `ProcessSteps` (titik + nomor, garis tergambar) | Katalog; belum dipakai halaman |
| Daftar isi menempel | `SectionIndex` | Layanan, katalog |
| Panel CTA | `CallToActionBand` (navy dengan cahaya lime, rata kiri, satu tombol, tiga langkah singkat) | Semua halaman kecuali beranda (formulir sudah jadi ajakan terakhir) |
| Footer korporat | `SiteFooter` (terang, ditutup tulisan "IBB": identitas, Perusahaan, Produk, Layanan, Kontak, Cek Status Tiket, Login Staf) | Semua halaman |

Komponen dasar: `Button` (primary, secondary, accent, secondary-inverse; ukuran md/lg; memuat, nonaktif), `TextLink`, `TextField`, `PasswordField` (tombol mata; CRM punya padanannya di `crm.js`), `DateField` (kalender, tampil dd/mm/yy), `Select`, `Textarea`, `Checkbox`, `FileField`, `Tag`, `Card`, `Alert`, `Dialog`, `Breadcrumb`, `Spinner`, `StageProgress`, `ContactItem`.

## 7. Ikon

Phosphor, bobot regular, warna mengikuti teks. Hanya di tempat yang membantu: navigasi utilitas (Cek Status Tiket, Login Staf), kontak (alamat, email, telepon, jam), tutup dialog, menu ponsel, panah tautan "Lihat detail". Tidak ada ikon hiasan di dalam lingkaran pada kartu, daftar, atau langkah; langkah cukup memakai angka.

## 8. Bentuk dan kedalaman

Radius 28 (bingkai, panel), 20 (kartu), 14 (panel kecil), 10 (input), pil penuh (tombol, label, header). Halaman datar; bayangan hanya untuk header, dialog, menu, dan jendela tiruan. Kaca hanya di header.

## 9. Gerak

**Library:** `motion` 12.43.0 (transisi halaman, mega menu, lembar ponsel, akordeon, kemunculan elemen hero) dan **GSAP 3.15.1 + ScrollTrigger + @gsap/react 2.1.2** (semua gerak yang terikat scroll).
Alasan GSAP: pemilik meminta animasi setingkat situs korporat (reveal per kata, parallax terikat scroll, garis tergambar mengikuti scroll, angka menghitung naik). ScrollTrigger memberi kontrol scrub dan titik mulai yang presisi; `useGSAP` + `gsap.matchMedia` membersihkan semua tween saat komponen dilepas dan mematikan gerak saat reduced motion. Ukuran: sekitar 28 KB gzip, dipisah ke chunk `vendor-gsap`.

Aturan:
- Hanya lewat komponen design system: `SplitHeading`, `ScrollReveal`, `CountUp`, `ParallaxImage`, `ProcessSteps`, `SectionHeading`, `HomeHero`, `SiteHeader`, `PageTransition`, `Accordion`. Komponen baru yang butuh GSAP memakai hook internal `design-system/animation/useScrollAnimation.js`. Halaman tidak menulis angka durasi; semua dari `tokens/motion.js` (dan `motion.css` untuk CSS).
- Hero beranda: label, judul, kalimat dan foto, lalu tombol muncul bergantian (0,6 s, jeda 0,08 s). Judul halaman dalam naik baris demi baris.
- Kisi interaktif bereaksi dalam 210 px dari kursor, diam di layar sentuh.
- Gerak masuk saat scroll: fade + naik 24 px, `expo.out`, 0,9 s, stagger 0,08 s, sekali saja. Garis aksen judul tergambar 1,2 s. Angka fakta menghitung naik 1,6 s (`power3.out`).
- Mega menu, menu ponsel, dan dialog mengunci scroll halaman (`design-system/hooks/useBodyScrollLock.js`, lebar scrollbar dikompensasi) dan menampilkan lapisan navy tipis yang menutup menu saat diklik.
- Header: menjadi bar mengambang setelah 8 px, transisi CSS 0,32 s pada `--capsule-progress`. Mega menu muncul/hilang 0,25 s dengan geser 8 px, menutup 160 ms setelah kursor keluar.
- Parallax foto maksimal 10% tinggi foto.
- Tidak ada gerak terus-menerus. Panah caret mega menu dibalik 180 derajat hanya sebagai penanda buka-tutup.
- Hover: perubahan warna/garis dan geser panah 4 px; tidak ada skala atau rotasi kartu.
- `prefers-reduced-motion: reduce`: semua tween GSAP tidak dibuat (elemen tampil di posisi akhir), `MotionConfig reducedMotion="user"`, CSS global memendekkan transisi.

## 10. Copy

Bahasa Indonesia baku yang ramah. CTA spesifik: "Ajukan Kebutuhan", "Cek Status Tiket", "Lihat Layanan". Isi halaman Layanan dan Produk tanpa tombol ke formulir; ajakannya satu di panel penutup, selain tombol di header (permintaan pemilik 2026-12-25). Tanpa kata hampa, tanpa em dash. Angka "20+ Proyek Selesai" dan "8+ Mitra & Klien" dari situs lama belum ditampilkan sampai ada sumbernya.

## 11. Konflik arahan yang dicatat (R-37)

- Revisi 4 (Swiss + Apple) melarang gradasi warna dan ikon di kartu; pemilik memilih tema baru pada 2026-12-25. Mengikuti arahan terbaru.
- Referensi memakai label pil dan frasa berwarna di tiap judul, kartu contoh di hero, dan ikon dalam lingkaran. Pemilik menyetujui menguranginya pada 2026-12-25 supaya tidak terasa seperti template.
- Harga dan testimoni di referensi tidak dipakai karena datanya tidak ada.
- unslop menyarankan tanpa parallax; pemilik meminta parallax halus. Mengikuti pemilik.
- unslop menyarankan judul tanpa titik akhir; judul hero asli ("... yang terus berkembang.") dipertahankan karena teks asli diminta pemilik.

## 12. CRM internal (Admin, Manajer, PIC)

Berkas: `backend/public/crm.css` (gaya), `crm.js` (tampilan dan perilaku), `index.html`. Bukan React, jadi nilai token ditulis ulang di `:root` pada `crm.css`; ubah keduanya bila palet berubah.

- **Suasana:** alat kerja harian. Menu samping navy dengan menu aktif lime, isi di atas krem, kartu putih radius 20, tombol pil Mantis dengan teks navy, tabel dalam bingkai membulat.
- **Warna bermakna:** prioritas memakai navy, biru muda, dan abu krem. Merah dan oranye hanya untuk SLA dan tugas yang terlambat atau mendekati batas (dan pesan galat).
- **Pipeline:** kartu digeser dengan pointer event. Tetikus mulai setelah 6 px, sentuhan setelah ditahan 220 ms supaya gulir biasa tetap jalan. Kartu pindah di layar lebih dulu, penyimpanan menyusul; bila gagal, kartu kembali dengan pesan. Hanya kolom yang berubah digambar ulang. Tahap "Selesai" selalu menanyakan hasil dulu.
- **Nilai rupiah:** disingkat di kartu dan laporan ("Rp 150 juta"), titik ribuan muncul saat mengetik. Oranye juga dipakai untuk prospek yang lewat target closing.
- **Tindakan yang tidak bisa dibatalkan** (menggabungkan klien, menghapus kontak) selalu memakai dialog yang menyebut nama datanya. Pesan ke klien diberi keterangan bahwa klien akan membacanya.
- **Pembaruan otomatis:** tiap 30 detik saat tab terbuka. Prospek baru memunculkan pemberitahuan, masuk ke panel lonceng, dan menambah angka di menu Prospek sampai dibuka. Tidak menggambar ulang isian atau pilihan yang sedang dipakai, dan dijeda saat kartu digeser.
- **Layar kecil:** di bawah 900 px menu menjadi lembar samping; tabel bergulir di dalam bingkainya.
- **Reduced motion:** kartu langsung berada di tempatnya tanpa animasi mendarat.

## 13. Yang perlu dikonfirmasi pemilik

1. Kalimat kebutuhan dan deskripsi tiap layanan (`need`, `description` di `serviceCatalog.js`): disusun dari situs lama, perlu dicek perusahaan.
2. Logo IBB resolusi tinggi atau SVG (file saat ini 225 px).
3. (Selesai 2026-12-25) Nama mitra yang benar: "PT Cardsindo Tiga Perkasa".
4. (Selesai 2026-12-25) M-Pro adalah PT Maha Properti Indonesia.
5. Sumber angka "20+ proyek" dan "8+ mitra & klien".
6. Izin foto produk (TapCash, Mandiri e-Money, chip) dan foto asli perusahaan.
7. Warna status merah/oranye dan perlu tidaknya dark mode.
