/*
 * Token gerak untuk animasi JavaScript (library `motion` dan GSAP). Nilai detik sama dengan motion.css;
 * ubah keduanya bersamaan. Halaman tidak boleh menulis angka durasi sendiri.
 * Semua gerak dimatikan oleh prefers-reduced-motion: <MotionConfig reducedMotion="user"> untuk `motion`,
 * gsap.matchMedia di useScrollAnimation untuk GSAP.
 */
export const DURATION_SECONDS = {
  fast: 0.15,
  base: 0.25,
  slow: 0.6,
  reveal: 0.9,
  heading: 1.1,
  count: 1.6,
  imageReveal: 1.2,
};

export const EASING = {
  standard: [0.16, 1, 0.3, 1],
  emphasized: [0.16, 1, 0.3, 1],
};

/* Nama kurva GSAP yang setara dengan EASING di atas. */
export const GSAP_EASE = {
  standard: 'expo.out',
  emphasized: 'expo.out',
  scrub: 'none',
};

export const REVEAL_OFFSET_PX = 24;
export const STAGGER_SECONDS = 0.08;
/* Jeda antar baris judul yang naik dari balik garis dasar. */
export const LINE_STAGGER_SECONDS = 0.12;

/* Titik mulai animasi scroll: saat tepi atas elemen melewati 88% tinggi layar. */
export const SCROLL_TRIGGER_START = 'top 88%';

/* Persentase geser foto parallax terhadap tingginya sendiri. */
export const PARALLAX_SHIFT_PERCENT = 4;

/* Gambar terbuka dari bawah sambil mengecil dari 112% ke ukuran asli. */
export const IMAGE_REVEAL_SCALE = 1.12;
/* Foto lebar membesar dari 90% ke 100% mengikuti scroll. */
export const SCROLL_SCALE_FROM = 0.9;
/* Galeri ter-pin mengikuti scroll dengan sedikit penghalusan (detik) agar geser terasa lembut. */
export const GALLERY_SCRUB_SECONDS = 0.6;

export const PAGE_TRANSITION_OFFSET_PX = 16;

/* Header menyusut menjadi kapsul sepanjang 160 px scroll pertama; warna teks berganti di tengahnya. */
export const HEADER_CAPSULE_SCROLL_RANGE_PX = 160;
export const HEADER_CONDENSED_THRESHOLD_PX = 80;

/* Mega menu: jeda sebelum menutup agar tidak berkedip saat kursor berpindah dari tombol ke panel. */
export const MEGA_MENU_CLOSE_DELAY_MS = 160;
export const MEGA_MENU_OFFSET_PX = 8;
