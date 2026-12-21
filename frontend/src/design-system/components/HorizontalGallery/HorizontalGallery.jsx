import { useRef } from 'react';
import { joinClassNames } from '../../joinClassNames.js';
import { gsap, useGSAP } from '../../animation/gsapRuntime.js';
import { GALLERY_SCRUB_SECONDS, GSAP_EASE } from '../../tokens/motion.js';
import styles from './HorizontalGallery.module.css';

/* Pin hanya di layar lebar dan bila gerak diizinkan; selain itu baris digeser biasa dengan jari/scroll. */
const PINNED_GALLERY_QUERY = '(min-width: 64rem) and (prefers-reduced-motion: no-preference)';

/**
 * Galeri gambar yang ter-pin: saat halaman di-scroll ke bawah, deretan ubin bergeser ke samping
 * sampai ubin terakhir terlihat, lalu halaman lanjut. Di ponsel dan saat reduced motion menjadi baris
 * yang bisa digeser (scroll-snap). `heading`: judul section; `children`: <li> berisi MediaTile.
 */
export function HorizontalGallery({ heading, label, children, className }) {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      const mediaMatcher = gsap.matchMedia();
      mediaMatcher.add(PINNED_GALLERY_QUERY, () => {
        const section = sectionRef.current;
        const viewport = section.querySelector('[data-gallery-viewport]');
        const track = section.querySelector('[data-gallery-track]');
        const travelDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
        viewport.style.overflow = 'hidden';

        gsap.to(track, {
          x: () => -travelDistance(),
          ease: GSAP_EASE.scrub,
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${travelDistance()}`,
            pin: true,
            scrub: GALLERY_SCRUB_SECONDS,
            invalidateOnRefresh: true,
          },
        });

        return () => {
          viewport.style.overflow = '';
        };
      });
      return () => mediaMatcher.revert();
    },
    { scope: sectionRef },
  );

  return (
    <div ref={sectionRef} className={joinClassNames(styles.gallery, className)}>
      {heading}
      <div className={styles.viewport} data-gallery-viewport>
        <ul role="list" aria-label={label} className={styles.track} data-gallery-track>
          {children}
        </ul>
      </div>
    </div>
  );
}
