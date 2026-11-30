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
  { token: '--font-size-display', sample: 'Solusi IT End-to-End', use: 'Judul hero (h1), 40 sampai 64 px, bobot 600' },
  { token: '--font-size-3xl', sample: 'Partner Teknologi untuk Kebutuhan Organisasi', use: 'Judul section (h2), 32 sampai 48 px' },
  { token: '--font-size-2xl', sample: 'Menjadi mitra transformasi digital terpercaya', use: 'Pernyataan besar, judul kartu lebar' },
  { token: '--font-size-xl', sample: 'Pengembangan Perangkat Lunak', use: 'Judul kartu (h3)' },
  { token: '--font-size-md', sample: 'Ceritakan tantangan atau kebutuhan organisasi Anda.', use: 'Teks pengantar section' },
  { token: '--font-size-base', sample: 'Setiap proyek kami tangani secara menyeluruh.', use: 'Teks isi, tombol' },
  { token: '--font-size-sm', sample: 'Senin – Jumat, 09.00 – 17.00 WIB', use: 'Keterangan, label kecil' },
];

export const spacingTokens = ['--space-1', '--space-2', '--space-3', '--space-4', '--space-5', '--space-6', '--space-7', '--space-8', '--space-9'];

export const rhythmTokens = [
  { token: '--space-section-roomy', use: 'Atas-bawah section isi (64 sampai 128 px)' },
  { token: '--space-section-compact', use: 'Atas-bawah pita pendek: mitra, CTA (48 sampai 80 px)' },
  { token: '--space-heading-to-content', use: 'Judul section ke isinya (32 sampai 48 px), Stack gap="heading"' },
  { token: '--space-stack-loose', use: 'Antar kelompok isi, Stack gap="loose"' },
  { token: '--space-stack-default', use: 'Antar elemen, Stack gap="default"' },
  { token: '--space-stack-tight', use: 'Label ke isinya, Stack gap="tight"' },
];

export const radiusTokens = [
  { token: '--radius-tag', use: 'Tag, garis aksen' },
  { token: '--radius-control', use: 'Tombol, input' },
  { token: '--radius-card', use: 'Kartu, foto, panel' },
  { token: '--radius-dialog', use: 'Dialog' },
];

export const elevationTokens = [
  { token: '--shadow-header', use: 'Header setelah halaman di-scroll' },
  { token: '--shadow-overlay', use: 'Dialog dan menu yang melayang' },
  { token: '--shadow-card-hover', use: 'Kartu foto saat disorot' },
  { token: '--shadow-floating-card', use: 'Kartu produk 3D di hero' },
];

export const layerTokens = [
  { token: '--z-index-base', value: '0', use: 'Isi halaman' },
  { token: '--z-index-header', value: '100', use: 'Header lengket' },
  { token: '--z-index-overlay', value: '200', use: 'Dialog, menu ponsel' },
];

export const breakpointTokens = [
  { name: '--viewport-md', value: '48rem (768 px)', use: 'Kartu dua kolom, footer dua kolom' },
  { name: '--viewport-lg', value: '64rem (1024 px)', use: 'Grid 12 kolom aktif, split teks + foto' },
  { name: '--viewport-xl', value: '75rem (1200 px)', use: 'Navigasi desktop lengkap, footer lima kolom' },
];

export const motionTokens = [
  { name: 'DURATION_SECONDS.fast / --duration-fast', value: '0,15 s', use: 'Hover warna, tekan tombol' },
  { name: 'DURATION_SECONDS.base / --duration-base', value: '0,25 s', use: 'Menu, garis aktif navbar, keluar halaman' },
  { name: 'DURATION_SECONDS.slow / --duration-slow', value: '0,6 s', use: 'Masuk halaman, sapuan kartu layanan' },
  { name: 'DURATION_SECONDS.reveal', value: '0,9 s', use: 'ScrollReveal (GSAP)' },
  { name: 'DURATION_SECONDS.heading', value: '1,1 s', use: 'SplitHeading per kata' },
  { name: 'DURATION_SECONDS.count', value: '1,6 s', use: 'CountUp' },
  { name: 'DURATION_SECONDS.draw', value: '1,2 s', use: 'Garis aksen judul tergambar' },
  { name: 'GSAP_EASE.emphasized / --easing-emphasized', value: 'expo.out', use: 'Semua gerak masuk' },
  { name: 'STAGGER_SECONDS', value: '0,08 s', use: 'Jeda antar kartu' },
  { name: 'REVEAL_OFFSET_PX', value: '24 px', use: 'Jarak naik saat muncul' },
];
