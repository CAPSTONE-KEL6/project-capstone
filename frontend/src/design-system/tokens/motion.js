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
  draw: 1.2,
};

export const EASING = {
  standard: [0.2, 0, 0, 1],
  emphasized: [0.16, 1, 0.3, 1],
};

/* Nama kurva GSAP yang setara dengan EASING di atas. */
export const GSAP_EASE = {
  standard: 'power2.out',
  emphasized: 'expo.out',
  scrub: 'none',
};

export const REVEAL_OFFSET_PX = 24;
export const STAGGER_SECONDS = 0.08;
export const WORD_STAGGER_SECONDS = 0.05;

/* Titik mulai animasi scroll: saat tepi atas elemen melewati 88% tinggi layar. */
export const SCROLL_TRIGGER_START = 'top 88%';

export const TILT_MAX_DEGREES = 6;
/* Redaman tinggi agar kartu kembali tenang tanpa memantul. */
export const TILT_SPRING = { stiffness: 140, damping: 28, mass: 0.8 };
export const TILT_PERSPECTIVE_PX = 900;

/* Persentase geser foto parallax terhadap tingginya sendiri. */
export const PARALLAX_SHIFT_PERCENT = 10;

/* Hero beranda memudar dan naik pelan saat halaman di-scroll menjauhinya. */
export const HERO_SCROLL_AWAY = { opacity: 0.2, yPercent: -12 };

export const PAGE_TRANSITION_OFFSET_PX = 16;

export const HEADER_SCROLL_THRESHOLD_PX = 24;
