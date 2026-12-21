# DESIGN.md: Arah Visual PT Indo Buana Berkah

> Sumber arah visual untuk design system dan semua halaman. Dibaca bersama `CLAUDE.md` (aturan) dan skill antislop + unslop (filter).
> Status: **revisi 4, Swiss + rasa Apple** (2026-12-21). Design system baru diterapkan ke Beranda untuk dibedah pemilik; halaman lain baru memakai header, footer, dan token baru.
> Token di `frontend/src/design-system/tokens/`; panduan visual lengkap di `/design-system` saat aplikasi berjalan.
> Aset: logo `frontend/public/brand/logo-ibb.png`, logo mitra `frontend/public/images/partners/`, palet `docs/design-references/color-palette-mp076.jpeg`, kredit foto dan logo di `docs/design-references/photo-credits.md`.

## 1. Identitas dan arah

PT Indo Buana Berkah adalah perusahaan TI Indonesia (berdiri 2020, Jakarta) untuk BUMN, BUMD, dan swasta: perangkat lunak, pengadaan hardware/software, infrastruktur, IoT, tenaga profesional TI, jaringan dan keamanan, serta uang elektronik dan chip kartu.

Arah (format unslop):
- **Produk:** situs profil dan pengajuan kebutuhan untuk pengambil keputusan pengadaan di BUMN dan swasta.
- **Karakter:** tenang, presisi, jernih.
- **Dunia:** gedung perkantoran Jakarta, ruang server, kartu fisik yang dipegang; rasa perangkat Apple (macOS, iPhone): permukaan putih, kaca tipis, gerak halus.
- **Momen:** satu foto kota lebar di bawah judul hero, foto produk nyata, logo mitra resmi.
- **Tanda khas:** header kapsul kaca yang mengambang di tengah atas saat di-scroll, dan garis Mantis pendek di atas setiap judul section.

Gaya: **Swiss Design + Minimalism** dengan rasa Apple. Grid tegas 12 kolom, tipografi Inter besar dan rapi, whitespace lega, perataan presisi pada satu garis tepi, satu aksen warna.

Acuan rasa: **metrodata.co.id** (utama), indocyber.co.id, openproject.org. Diambil rasanya (foto nyata, tipografi besar tenang, grid rapi, whitespace seimbang, garis tipis sebagai pemisah), bukan disalin (R-30).

**Teks:** semua teks konten berasal dari situs lama (`backend/public/index.html`), keputusan pemilik 2026-11-30. Beranda boleh memotongnya; halaman detail memakai teks lengkap. Em dash diganti koma.

## 2. Design Read dan dial

- **Situs publik:** company profile B2B, Swiss + Apple. **ENERGY 2 / RHYTHM 2 / MOTION 3**: warna hemat dan tanpa ikon hiasan, ritme konsisten dengan variasi komposisi (split 5/7, grid kartu, daftar bernomor, akordeon), gerak halus tetapi lengkap (judul per baris, reveal, count-up, parallax, header kapsul, mega menu).
- **CRM internal:** alat kerja harian. **ENERGY 1 / RHYTHM 1 / MOTION 1**.

## 3. Warna (hemat)

| Nama | Hex | Peran | Aturan |
|---|---|---|---|
| Putih | `#FFFFFF` | Latar halaman dan kartu | Dominan |
| Midnight Mirage | `#001F3F` | Teks, judul, footer, section navy | Dominan kedua |
| Mantis | `#74C365` | Tombol utama (teks navy 7,68:1), garis aksen judul, penanda aktif | Hanya aksi utama dan aksen kecil. Tidak pernah teks di latar terang (2,16:1) |
| First Colors of Spring | `#DBE64C` | Tombol hero di atas foto navy, cincin fokus di latar gelap | Satu aksen kecil per area navy. Tidak pernah teks di latar terang (1,26:1) |
| Praxeti White | `#F6F7ED` | Abu lembut untuk blok kerja (kartu foto, formulir, pita CTA) | Tidak bergantian tanpa alasan |
| Teks sekunder | `#3B4F6B` | Paragraf pengantar | 8,34:1 di putih |
| Teks di navy | `#C2CEDE` | Paragraf di navy | 10,39:1 |
| Nuit Blanche | `#1E488F` | Cincin fokus di latar terang | 8,83:1 |
| Bahaya | `#B42318` | Error form | 6,57:1, selalu dengan ikon dan teks |

Satu layar memakai paling banyak navy + putih/abu lembut + Mantis di tombol. Lime hanya muncul di area navy. Tidak ada gradien warna ke warna; satu-satunya gradien adalah lapisan navy di atas foto agar teks putih lolos kontras.

## 4. Tipografi

**Inter** (permintaan pemilik), bobot 400 (isi), 500 (pengantar), 600 (judul), 700 (tautan navbar, tombol, angka fakta).
- Skala (di 1440 px, mengecil dengan clamp sampai 375 px): hero 64 px, display 56 px (h1 halaman dalam), 3xl 44 px (judul section), xl 24 px / lg 20 px (judul kartu), md 20 px (pengantar), base 18 px (isi), navbar 16 px, tombol 17 px, sm 14 px.
- Baris teks paling lebar 62 karakter. Kalimat biasa, tanpa label huruf kapital bertracking lebar.
- Angka memakai `tabular-nums`.

## 5. Sistem tata letak (aturan grid dan jarak, wajib)

| Aturan | Nilai |
|---|---|
| Satu skala | Kelipatan 8: `--space-1` 8, `--space-2` 16, `--space-3` 24, `--space-4` 32, `--space-5` 48, `--space-6` 64, `--space-7` 96, `--space-8` 128 |
| Kelompokkan | 8 px di dalam satu kelompok (`--space-group-inner`, `Stack gap="tight"`), 24 px antar kelompok (`--space-group`, `Stack gap="default"`), 48 sampai 64 px judul ke isi (`Stack gap="heading"`), padding section 88 px atas dan 56 px bawah di desktop (`--space-section-top`, `--space-section-bottom`), 64 dan 48 px di ponsel |
| Satu margin | Semua isi berdiri di tepi container yang sama: lebar isi 1280 px, gutter 16 px di ponsel sampai 80 px di 1440 px, grid 12 kolom mulai 1024 px |
| Padding rata | Kartu dan panel memakai padding yang sama di keempat sisi (`--space-card` 24, `--space-card-large` 32) |
| Ruang jempol | Tombol dan field 48 px (`--control-height`), tombol besar 56 px (`--control-height-large`), tombol navbar 44 px (`--control-height-compact`); jarak antar tombol 8 px; target sentuh lain minimal 44 px |
| Patokan ukuran | Diukur dari situs pemilik (bakmiekembar.vercel.app) di 1440 px: header 80 px, tautan navbar 16 px tebal, teks isi 18 px, pengantar 20 px bobot 500 (line-height 1,52), tombol 17 px tebal radius 12 px, h1 64 px, h2 44 px, h3 20 sampai 24 px |
| Preset Grid | `split-5-7` / `split-7-5`, `split-6-6`, `cards-2`, `cards-3`, `cards-4`, `aside-3-9`; halaman tidak menulis kolom sendiri |
| Struktur section | `Section` > `Container` > `Stack gap="heading"` > `SectionHeading` + isi |
| Perataan | Judul rata kiri; satu tombol ke halaman detail di kanan judul (`SectionHeading action`) |
| Latar section | `white` bawaan; `paper` untuk blok kerja (kebutuhan, formulir); `navy` untuk satu pernyataan besar per halaman (visi-misi). Dua section putih berurutan dipisah garis tipis (`hasDivider`) |
| Breakpoint | 768 px (dua kolom), 1024 px (12 kolom), 1280 px (navigasi desktop dan mega menu), 1440 px (nama di samping logo header penuh) |

## 6. Pola section (komponen di `design-system/components/`)

| Pola | Komponen | Dipakai di |
|---|---|---|
| Navigasi | `SiteHeader`: mega menu Produk/Layanan (hover, klik, keyboard), kapsul kaca saat scroll, lembar ponsel dengan akordeon | Semua halaman |
| Hero beranda | `HomeHero`: putih, judul 10 kolom naik per baris, kalimat + dua tombol 6 kolom, tagline 4 kolom kanan, foto lebar parallax | Beranda |
| Daftar bernomor | `NumberedList` (kebutuhan klien, garis navy tipis, nomor kecil) | Beranda |
| Tanya-jawab | `Accordion` (hanya pertanyaan berjawaban fakta sistem) | Beranda |
| Pembuka halaman | `PageHero` | Tentang Kami, Produk, Layanan |
| Grid kartu layanan | `Grid layout="cards-3"` + `ServiceCard` (bernomor, tanpa ikon) | Beranda |
| Kartu produk | `Grid layout="cards-3"` + `FeatureCard` (foto + teks) | Beranda |
| Kartu produk / layanan detail | `FeatureCard` (foto + teks, berselang-seling) | Beranda, Produk, Layanan |
| Split teks + foto | `MediaSplit` | Beranda (profil), Tentang Kami |
| Blok fakta | `FactList` + `CountUp` (hanya fakta dari data situs: 2020, 6 layanan, 3 produk, 4 mitra) | Beranda, Tentang Kami |
| Bukti | `FactList` + `CountUp` lalu `PartnerLogoMarquee` dalam satu section "Dipercaya Oleh" | Beranda; grid `PartnerLogo` di Tentang Kami |
| Alur langkah | `ProcessSteps` (titik + nomor, garis tergambar) | Produk |
| Daftar isi menempel | `SectionIndex` | Layanan, katalog |
| Pita CTA | `CallToActionBand` (abu lembut, satu tombol utama) | Semua halaman kecuali beranda (formulir sudah jadi ajakan terakhir) |
| Footer korporat | `SiteFooter` (navy: identitas, Perusahaan, Produk, Layanan, Kontak, Cek Status Tiket, Login Staf) | Semua halaman |

Komponen dasar: `Button` (primary, secondary, accent, secondary-inverse; ukuran md/lg; memuat, nonaktif), `TextLink`, `TextField`, `Select`, `Textarea`, `Checkbox`, `FileField`, `Tag`, `Card`, `Alert`, `Dialog`, `Breadcrumb`, `Spinner`, `StageProgress`, `ContactItem`.

## 7. Ikon

Phosphor, bobot regular, warna mengikuti teks. Hanya di tempat yang membantu: navigasi utilitas (Cek Status Tiket, Login Staf), kontak (alamat, email, telepon, jam), tutup dialog, menu ponsel, panah tautan "Lihat detail". Tidak ada ikon di kartu, judul, atau fakta, dan tidak ada kotak ikon berwarna.

## 8. Bentuk dan kedalaman

Radius 4 (tag, garis aksen), 8 (tombol, input), 16 (kartu, foto), 20 (dialog, mega menu, lembar ponsel), pil penuh hanya untuk header kapsul dan tombol di dalamnya (radius bersarang). Halaman datar; bayangan hanya untuk header kapsul (kecil, netral), dialog dan mega menu, dan kartu foto saat disorot. Kaca (blur 20 px, putih 86%) hanya di header kapsul: satu elemen, sesuai dosis R-10. Pemisah memakai garis tipis abu.

## 9. Gerak

**Library:** `motion` 12.43.0 (transisi halaman, mega menu, lembar ponsel, akordeon, kemunculan elemen hero) dan **GSAP 3.15.1 + ScrollTrigger + @gsap/react 2.1.2** (semua gerak yang terikat scroll).
Alasan GSAP: pemilik meminta animasi setingkat situs korporat (reveal per kata, parallax terikat scroll, garis tergambar mengikuti scroll, angka menghitung naik). ScrollTrigger memberi kontrol scrub dan titik mulai yang presisi; `useGSAP` + `gsap.matchMedia` membersihkan semua tween saat komponen dilepas dan mematikan gerak saat reduced motion. Ukuran: sekitar 28 KB gzip, dipisah ke chunk `vendor-gsap`.

Aturan:
- Hanya lewat komponen design system: `SplitHeading`, `ScrollReveal`, `CountUp`, `ParallaxImage`, `ProcessSteps`, `SectionHeading`, `HomeHero`, `SiteHeader`, `PageTransition`, `Accordion`. Komponen baru yang butuh GSAP memakai hook internal `design-system/animation/useScrollAnimation.js`. Halaman tidak menulis angka durasi; semua dari `tokens/motion.js` (dan `motion.css` untuk CSS).
- Judul hero naik baris demi baris (1,1 s, jeda 0,12 s per baris, expo.out); lead, tombol, dan tagline menyusul.
- Gerak masuk saat scroll: fade + naik 24 px, `expo.out`, 0,9 s, stagger 0,08 s, sekali saja. Garis aksen judul tergambar 1,2 s. Angka fakta menghitung naik 1,6 s (`power3.out`).
- Mega menu, menu ponsel, dan dialog mengunci scroll halaman (`design-system/hooks/useBodyScrollLock.js`, lebar scrollbar dikompensasi) dan menampilkan lapisan navy tipis yang menutup menu saat diklik.
- Header: progres kapsul terikat scroll lewat ScrollTrigger (`--capsule-progress` 0 ke 1 dalam 160 px). Mega menu muncul/hilang 0,25 s dengan geser 8 px, menutup 160 ms setelah kursor keluar.
- Parallax foto maksimal 10% tinggi foto.
- Tidak ada pantulan, putaran, atau gerak berulang. Satu-satunya gerak terus-menerus adalah marquee logo mitra (36 s per putaran), berhenti saat disorot/difokus dan punya tombol jeda. Panah caret mega menu dibalik 180 derajat hanya sebagai penanda buka-tutup.
- Hover: perubahan warna/garis dan geser panah 4 px; tidak ada skala atau rotasi kartu.
- `prefers-reduced-motion: reduce`: semua tween GSAP tidak dibuat (elemen tampil di posisi akhir), `MotionConfig reducedMotion="user"`, CSS global memendekkan transisi, marquee tampil statis.

## 10. Copy

Bahasa Indonesia baku yang ramah. CTA spesifik: "Ajukan Kebutuhan", "Cek Status Tiket", "Diskusikan kebutuhan", "Lihat Layanan". Tanpa kata hampa, tanpa em dash. Angka "20+ Proyek Selesai" dan "8+ Mitra & Klien" dari situs lama belum ditampilkan sampai ada sumbernya.

## 11. Konflik arahan yang dicatat (R-37)

- unslop menyarankan judul bobot 400 sampai 500 dan tanpa parallax; pemilik meminta Inter 600 seperti Metrodata dan parallax halus. Mengikuti pemilik.
- unslop menyarankan judul tanpa titik akhir; judul hero asli ("... yang terus berkembang.") dipertahankan karena teks asli diminta pemilik.

## 12. Yang perlu dikonfirmasi pemilik

1. Persetujuan Beranda revisi 4 (Swiss + Apple) sebelum pola yang sama diterapkan ke Tentang Kami, Produk, dan Layanan.
2. Logo IBB resolusi tinggi atau SVG (file saat ini 225 px).
3. Nama mitra: situs resmi menulis "PT Cardsindo Tiga Perkasa", PRD menulis "Carsindo".
4. Situs resmi M-Pro (belum ditemukan, ditampilkan sebagai nama).
5. Sumber angka "20+ proyek" dan "8+ mitra & klien".
6. Izin foto produk (TapCash, Mandiri e-Money, chip) dan foto asli perusahaan.
7. Warna status merah/oranye dan perlu tidaknya dark mode.
