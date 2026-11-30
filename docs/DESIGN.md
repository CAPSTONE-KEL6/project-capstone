# DESIGN.md: Arah Visual PT Indo Buana Berkah

> Sumber arah visual untuk design system dan semua halaman. Dibaca bersama `CLAUDE.md` (aturan) dan skill antislop + unslop (filter).
> Status: **revisi 3, design system korporat** (2026-12-01), menunggu persetujuan pemilik sebelum halaman lain dirombak.
> Token di `frontend/src/design-system/tokens/`; panduan visual lengkap di `/design-system` saat aplikasi berjalan.
> Aset: logo `frontend/public/brand/logo-ibb.png`, logo mitra `frontend/public/images/partners/`, palet `docs/design-references/color-palette-mp076.jpeg`, kredit foto dan logo di `docs/design-references/photo-credits.md`.

## 1. Identitas dan arah

PT Indo Buana Berkah adalah perusahaan TI Indonesia (berdiri 2020, Jakarta) untuk BUMN, BUMD, dan swasta: perangkat lunak, pengadaan hardware/software, infrastruktur, IoT, tenaga profesional TI, jaringan dan keamanan, serta uang elektronik dan chip kartu.

Arah (format unslop):
- **Produk:** situs profil dan pengajuan kebutuhan untuk pengambil keputusan pengadaan di BUMN dan swasta.
- **Karakter:** tenang, teliti, dapat dipercaya.
- **Dunia:** gedung perkantoran Jakarta, ruang server, kartu fisik yang dipegang.
- **Momen:** foto besar nyata (kota, ruang server, kartu TapCash dan Mandiri e-Money yang miring 3D di hero), logo mitra resmi.
- **Tanda khas:** garis Mantis pendek di atas setiap judul section yang tergambar saat terlihat.

Acuan rasa: **metrodata.co.id** (utama), indocyber.co.id, openproject.org. Diambil rasanya (foto nyata, tipografi besar tenang, grid rapi, whitespace seimbang, garis tipis sebagai pemisah), bukan disalin (R-30).

**Teks:** semua teks konten berasal dari situs lama (`backend/public/index.html`), keputusan pemilik 2026-11-30. Beranda boleh memotongnya; halaman detail memakai teks lengkap. Em dash diganti koma.

## 2. Design Read dan dial

- **Situs publik:** company profile B2B, gaya korporat profesional. **ENERGY 2 / RHYTHM 2 / MOTION 3**. Pemilik meminta "jangan ramai": energi diturunkan ke 2 (warna hemat, tanpa ikon hiasan), ritme konsisten dengan sedikit variasi (split, grid kartu, pita), gerak tetap kaya tetapi halus (scroll reveal, parallax, pin daftar isi, marquee).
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

**Inter** (permintaan pemilik, sama dengan referensi Metrodata), bobot 400 (isi), 600 (judul, tombol), 700 (angka fakta saja).
- Skala: display 40 sampai 64 px (h1), 3xl 32 sampai 48 px (judul section), xl 24 px (judul kartu), md 18 px (pengantar), base 16 px, sm 14 px.
- Baris teks paling lebar 62 karakter. Kalimat biasa, tanpa label huruf kapital bertracking lebar.
- Angka memakai `tabular-nums`.

## 5. Sistem tata letak

| Aturan | Nilai |
|---|---|
| Container | lebar isi 1200 px (`--container-width-default`), gutter 16 sampai 40 px |
| Grid | 12 kolom mulai 1024 px, gap 16 sampai 32 px, hanya lewat preset komponen `Grid` |
| Preset Grid | `split-5-7` / `split-7-5` (teks 5 + visual 7), `split-6-6`, `cards-2`, `cards-3` (kartu 4 kolom), `cards-4` (3 kolom), `aside-3-9` (daftar isi + isi) |
| Ritme vertikal | section isi 64 sampai 128 px (`roomy`), pita 48 sampai 80 px (`compact`), judul ke isi 32 sampai 48 px (`Stack gap="heading"`), antar kelompok 48 px (`loose`), antar elemen 24 px, label ke isi 12 px |
| Struktur section | `Section` > `Container` > `Stack gap="heading"` > `SectionHeading` + isi |
| Perataan | Judul section rata kiri dengan satu tombol ke halaman detail di kanan (`SectionHeading action`). Rata tengah hanya untuk judul pendek tanpa paragraf (Dipercaya Oleh) |
| Latar section | `white` bawaan; `paper` untuk blok kerja (kartu foto, formulir, pita CTA); `navy` untuk satu pernyataan besar per halaman (visi-misi). Dua section putih berurutan dipisah garis tipis (`hasDivider`) |
| Breakpoint | 768 px (dua kolom), 1024 px (12 kolom), 1200 px (navigasi desktop penuh, footer lima kolom) |

## 6. Pola section (komponen di `design-system/components/`)

| Pola | Komponen | Dipakai di |
|---|---|---|
| Hero beranda | `HomeHero` + `FloatingCardStack` | Beranda |
| Pembuka halaman | `PageHero` | Tentang Kami, Produk, Layanan |
| Grid kartu layanan | `Grid layout="cards-3"` + `ServiceCard` (bernomor, tanpa ikon) | Beranda |
| Kartu produk / layanan detail | `FeatureCard` (foto + teks, berselang-seling) | Beranda, Produk, Layanan |
| Split teks + foto | `MediaSplit` | Beranda (profil), Tentang Kami |
| Blok fakta | `FactList` + `CountUp` (hanya fakta dari data situs: 2020, 6 layanan, 3 produk, 4 mitra) | Beranda, Tentang Kami |
| Baris logo mitra | `PartnerLogoMarquee` (beranda), grid `PartnerLogo` (Tentang Kami) | Beranda, Tentang Kami |
| Alur langkah | `ProcessSteps` (titik + nomor, garis tergambar) | Produk |
| Daftar isi menempel | `SectionIndex` | Layanan, katalog |
| Pita CTA | `CallToActionBand` (abu lembut, satu tombol utama) | Semua halaman kecuali beranda (formulir sudah jadi ajakan terakhir) |
| Footer korporat | `SiteFooter` (navy: identitas, Perusahaan, Produk, Layanan, Kontak, Cek Status Tiket, Login Staf) | Semua halaman |

Komponen dasar: `Button` (primary, secondary, accent, secondary-inverse; ukuran md/lg; memuat, nonaktif), `TextLink`, `TextField`, `Select`, `Textarea`, `Checkbox`, `FileField`, `Tag`, `Card`, `Alert`, `Dialog`, `Breadcrumb`, `Spinner`, `StageProgress`, `ContactItem`.

## 7. Ikon

Phosphor, bobot regular, warna mengikuti teks. Hanya di tempat yang membantu: navigasi utilitas (Cek Status Tiket, Login Staf), kontak (alamat, email, telepon, jam), tutup dialog, menu ponsel, panah tautan "Lihat detail". Tidak ada ikon di kartu, judul, atau fakta, dan tidak ada kotak ikon berwarna.

## 8. Bentuk dan kedalaman

Radius 4 (tag, garis aksen), 8 (tombol, input), 12 (kartu, foto), 16 (dialog). Halaman datar; bayangan hanya untuk header setelah scroll, dialog, kartu foto saat disorot, dan kartu produk 3D di hero. Pemisah memakai garis tipis abu.

## 9. Gerak

**Library:** `motion` 12.43.0 (masuk halaman, menu ponsel, garis aktif navbar, tilt kartu) dan **GSAP 3.15.1 + ScrollTrigger + @gsap/react 2.1.2** (semua gerak yang terikat scroll).
Alasan GSAP: pemilik meminta animasi setingkat situs korporat (reveal per kata, parallax terikat scroll, garis tergambar mengikuti scroll, angka menghitung naik). ScrollTrigger memberi kontrol scrub dan titik mulai yang presisi; `useGSAP` + `gsap.matchMedia` membersihkan semua tween saat komponen dilepas dan mematikan gerak saat reduced motion. Ukuran: sekitar 28 KB gzip, dipisah ke chunk `vendor-gsap`.

Aturan:
- Hanya lewat komponen design system: `ScrollReveal`, `SplitHeading`, `CountUp`, `ParallaxImage`, `ProcessSteps`, `SectionHeading`, `HomeHero`, `PageTransition`. Komponen baru yang butuh GSAP memakai hook internal `design-system/animation/useScrollAnimation.js`. Halaman tidak menulis angka durasi; semua dari `tokens/motion.js` (dan `motion.css` untuk CSS).
- Gerak masuk: fade + naik 24 px, easing `expo.out`, 0,9 s, stagger 0,08 s, sekali saja. Judul h1 naik per kata. Garis aksen judul tergambar 1,2 s.
- Parallax foto maksimal 10% tinggi foto. Hero memudar pelan saat di-scroll menjauh.
- Tidak ada pantulan, putaran, atau gerak berulang. Satu-satunya gerak terus-menerus adalah marquee logo mitra (36 s per putaran), berhenti saat disorot/difokus dan punya tombol jeda.
- Hover: perubahan warna/garis dan geser panah 4 px; tidak ada skala atau rotasi kartu.
- `prefers-reduced-motion: reduce`: semua tween GSAP tidak dibuat (elemen tampil di posisi akhir), `MotionConfig reducedMotion="user"`, CSS global memendekkan transisi, marquee tampil statis.

## 10. Copy

Bahasa Indonesia baku yang ramah. CTA spesifik: "Ajukan Kebutuhan", "Cek Status Tiket", "Diskusikan kebutuhan", "Lihat Layanan". Tanpa kata hampa, tanpa em dash. Angka "20+ Proyek Selesai" dan "8+ Mitra & Klien" dari situs lama belum ditampilkan sampai ada sumbernya.

## 11. Konflik arahan yang dicatat (R-37)

- unslop menyarankan judul bobot 400 sampai 500 dan tanpa parallax; pemilik meminta Inter 600 seperti Metrodata dan parallax halus. Mengikuti pemilik.
- unslop menyarankan judul tanpa titik akhir; judul hero asli ("... yang terus berkembang.") dipertahankan karena teks asli diminta pemilik.

## 12. Yang perlu dikonfirmasi pemilik

1. Persetujuan design system revisi 3 ini sebelum halaman lain dirombak.
2. Logo IBB resolusi tinggi atau SVG (file saat ini 225 px).
3. Nama mitra: situs resmi menulis "PT Cardsindo Tiga Perkasa", PRD menulis "Carsindo".
4. Situs resmi M-Pro (belum ditemukan, ditampilkan sebagai nama).
5. Sumber angka "20+ proyek" dan "8+ mitra & klien".
6. Izin foto produk (TapCash, Mandiri e-Money, chip) dan foto asli perusahaan.
7. Warna status merah/oranye dan perlu tidaknya dark mode.
