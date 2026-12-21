import { useEffect, useState } from 'react';

/** true setelah halaman di-scroll melewati `thresholdPx`; dipakai header untuk berganti warna teks. */
export function useHasScrolledPast(thresholdPx) {
  const [hasScrolledPast, setHasScrolledPast] = useState(false);

  useEffect(() => {
    function updateScrollState() {
      setHasScrolledPast(window.scrollY > thresholdPx);
    }
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, [thresholdPx]);

  return hasScrolledPast;
}
