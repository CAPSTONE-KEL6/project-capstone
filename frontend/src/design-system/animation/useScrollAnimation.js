import { gsap, useGSAP } from './gsapRuntime.js';

const MOTION_ALLOWED_QUERY = '(prefers-reduced-motion: no-preference)';

/**
 * Menjalankan `createAnimation(scopeElement)` hanya bila pengguna tidak memilih reduced motion.
 * Tween dan ScrollTrigger yang dibuat di dalamnya otomatis dibersihkan saat komponen dilepas
 * (useGSAP) atau saat preferensi gerak berubah (gsap.matchMedia), sehingga elemen kembali ke
 * keadaan aslinya yang terlihat.
 */
export function useScrollAnimation(scopeRef, createAnimation, dependencies = []) {
  useGSAP(
    () => {
      const mediaMatcher = gsap.matchMedia();
      mediaMatcher.add(MOTION_ALLOWED_QUERY, () => createAnimation(scopeRef.current));
      return () => mediaMatcher.revert();
    },
    { scope: scopeRef, dependencies },
  );
}
