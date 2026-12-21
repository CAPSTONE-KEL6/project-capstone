/*
 * Daftar token yang ditampilkan di katalog /design-system. Nilai aslinya ada di
 * src/design-system/tokens; daftar ini hanya nama, peran, dan hasil ukur kontras
 * (contrast-check.py, 2026-12-01) agar tim tahu kapan memakai masing-masing.
 */

export const colorTokens = [
  { name: 'Midnight Mirage', token: '--color-brand-navy', role: 'Primer: teks, judul, footer, section gelap', contrast: '16,56:1 di putih' },
  { name: 'Mantis', token: '--color-brand-mantis', role: 'Primer: hanya tombol utama dan aksen kecil (garis judul, penanda aktif)', contrast: 'Navy di atasnya 7,68:1. Bukan untuk teks di putih (2,16:1)' },
  { name: 'First Colors of Spring', token: '--color-brand-lime', role: 'Sekunder: satu aksen kecil di area navy (tombol hero), cincin fokus di latar gelap', contrast: 'Navy di atasnya 12,17:1. Bukan untuk teks di putih (1,26:1)' },
  { name: 'Putih', token: '--color-neutral-white', role: 'Latar halaman dan kartu', contrast: 'Latar' },
  { name: 'Praxeti White', token: '--color-brand-paper', role: 'Latar abu lembut untuk blok kerja', contrast: 'Navy 15,34:1' },
  { name: 'Teks sekunder', token: '--color-neutral-700', role: 'Paragraf pengantar, label', contrast: '8,34:1 di putih, 7,73:1 di paper' },
  { name: 'Teks sekunder di navy', token: '--color-neutral-on-dark-muted', role: 'Paragraf di section navy dan footer', contrast: '10,39:1 di navy' },
  { name: 'Batas kontrol', token: '--color-neutral-500', role: 'Garis tepi input (non-teks)', contrast: '4,09:1 di putih, lolos 3:1 untuk komponen' },
  { name: 'Nuit Blanche', token: '--color-brand-blue', role: 'Cincin fokus di latar terang, hover tombol navy', contrast: '8,83:1 di putih' },
  { name: 'Bahaya', token: '--color-status-danger', role: 'Pesan error form', contrast: '6,57:1 di putih' },
];

export const typeScale = [
  { token: '--font-size-hero', sample: 'Solusi teknologi untuk kebutuhan bisnis', use: 'Judul hero beranda (h1), 40 sampai 64 px, bobot 600' },
  { token: '--font-size-display', sample: 'Solusi IT End-to-End', use: 'Judul pembuka halaman dalam (h1), 36 sampai 56 px' },
  { token: '--font-size-3xl', sample: 'Partner Teknologi untuk Kebutuhan Organisasi', use: 'Judul section (h2), 32 sampai 44 px' },
  { token: '--font-size-2xl', sample: 'Menjadi mitra transformasi digital terpercaya', use: 'Pernyataan besar, judul kartu lebar' },
  { token: '--font-size-xl', sample: 'Pengembangan Perangkat Lunak', use: 'Judul kartu (h3)' },
  { token: '--font-size-md', sample: 'Ceritakan tantangan atau kebutuhan organisasi Anda.', use: 'Teks pengantar, 17 sampai 20 px bobot 500' },
  { token: '--font-size-base', sample: 'Setiap proyek kami tangani secara menyeluruh.', use: 'Teks isi, 16 sampai 18 px' },
  { token: '--font-size-sm', sample: 'Senin – Jumat, 09.00 – 17.00 WIB', use: 'Keterangan, label kecil' },
];

export const spacingTokens = ['--space-1', '--space-2', '--space-3', '--space-4', '--space-5', '--space-6', '--space-7', '--space-8'];

export const rhythmTokens = [
  { token: '--space-section-top / --space-section-bottom', use: 'Padding section: 88 px atas dan 56 px bawah di desktop, 64 dan 48 px di ponsel' },
  { token: '--space-section-compact', use: 'Atas-bawah pita pendek: CTA (48 sampai 96 px)' },
  { token: '--space-heading-to-content', use: 'Judul section ke isinya (48 sampai 64 px), Stack gap="heading"' },
  { token: '--space-group', use: 'Antar kelompok: 24 px, Stack gap="default"' },
  { token: '--space-group-inner', use: 'Di dalam satu kelompok: 8 px, Stack gap="tight"' },
  { token: '--space-card / --space-card-large', use: 'Padding kartu dan panel, sama di keempat sisi: 24 atau 32 px' },
  { token: '--control-height / -large / -compact', use: 'Tombol dan field 48 px, tombol besar 56 px, tombol navbar 44 px; jarak antar tombol 8 px (--control-gap)' },
];

export const radiusTokens = [
  { token: '--radius-tag', use: 'Tag, garis aksen' },
  { token: '--radius-control', use: 'Tombol, input' },
  { token: '--radius-card', use: 'Kartu, foto, panel' },
  { token: '--radius-dialog', use: 'Dialog, mega menu, lembar menu ponsel' },
  { token: '--radius-capsule', use: 'Hanya header kapsul dan tombol di dalamnya' },
];

export const elevationTokens = [
  { token: '--shadow-header', use: 'Header setelah halaman di-scroll' },
  { token: '--shadow-overlay', use: 'Dialog dan menu yang melayang' },
  { token: '--shadow-product', use: 'Kartu dan chip produk di hero beranda' },
  { token: '--shadow-capsule', use: 'Header kapsul mengambang (kaca, blur 20 px)' },
];

export const layerTokens = [
  { token: '--z-index-base', value: '0', use: 'Isi halaman' },
  { token: '--z-index-header', value: '100', use: 'Header lengket' },
  { token: '--z-index-overlay', value: '200', use: 'Dialog, menu ponsel' },
];

export const breakpointTokens = [
  { name: '--viewport-md', value: '48rem (768 px)', use: 'Kartu dua kolom, footer dua kolom' },
  { name: '--viewport-lg', value: '64rem (1024 px)', use: 'Grid 12 kolom aktif, split teks + foto' },
  { name: '--viewport-xl', value: '80rem (1280 px)', use: 'Navigasi desktop dan mega menu, footer lima kolom' },
  { name: '--viewport-below-2xl', value: 'di bawah 90rem (1440 px)', use: 'Nama di samping logo header disembunyikan antara 1280 dan 1439 px' },
];

export const motionTokens = [
  { name: 'DURATION_SECONDS.fast / --duration-fast', value: '0,15 s', use: 'Hover warna, tekan tombol' },
  { name: 'DURATION_SECONDS.base / --duration-base', value: '0,25 s', use: 'Menu, garis aktif navbar, keluar halaman' },
  { name: 'DURATION_SECONDS.slow / --duration-slow', value: '0,6 s', use: 'Masuk halaman, sapuan kartu layanan' },
  { name: 'DURATION_SECONDS.reveal', value: '0,9 s', use: 'ScrollReveal (GSAP)' },
  { name: 'DURATION_SECONDS.heading', value: '1,1 s', use: 'SplitHeading per kata' },
  { name: 'DURATION_SECONDS.count', value: '1,6 s', use: 'CountUp' },
  { name: 'GSAP_EASE.emphasized / --easing-emphasized', value: 'expo.out', use: 'Semua gerak masuk' },
  { name: 'LINE_STAGGER_SECONDS', value: '0,12 s', use: 'Jeda antar baris judul hero' },
  { name: 'HEADER_CAPSULE_SCROLL_RANGE_PX', value: '160 px', use: 'Panjang scroll header berubah menjadi kapsul' },
  { name: 'MEGA_MENU_CLOSE_DELAY_MS', value: '160 ms', use: 'Jeda tutup mega menu saat kursor keluar' },
  { name: 'STAGGER_SECONDS', value: '0,08 s', use: 'Jeda antar kartu' },
  { name: 'REVEAL_OFFSET_PX', value: '24 px', use: 'Jarak naik saat muncul' },
];
