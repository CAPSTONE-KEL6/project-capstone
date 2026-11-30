import { useEffect } from 'react';
import { useLocation } from 'react-router';

/*
 * React Router tidak menggulir halaman sendiri. Saat pindah halaman, mulai dari atas; bila alamat
 * membawa hash (mis. /#ajukan-kebutuhan), gulir ke elemen itu. `key` ikut diamati agar klik ulang
 * tautan yang sama tetap menggulir.
 */
export function useScrollOnNavigate() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return undefined;
    }

    const frameId = window.requestAnimationFrame(() => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) {
        return;
      }
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'instant' : 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [pathname, hash, key]);
}
