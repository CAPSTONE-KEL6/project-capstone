import { useRef } from 'react';
import { joinClassNames } from '../../joinClassNames.js';
import { gsap } from '../../animation/gsapRuntime.js';
import { useScrollAnimation } from '../../animation/useScrollAnimation.js';
import { GSAP_EASE, PARALLAX_SHIFT_PERCENT } from '../../tokens/motion.js';
import styles from './ParallaxImage.module.css';

/**
 * Foto yang bergeser lebih lambat dari halaman saat di-scroll (terikat posisi scroll), memberi
 * kedalaman pada foto besar. Foto dibuat lebih tinggi dari bingkainya sehingga tepinya tidak pernah
 * terlihat. `isPriority` untuk foto hero: dimuat paling awal, tidak lazy.
 */
export function ParallaxImage({ image, isPriority = false, className }) {
  const frameRef = useRef(null);

  useScrollAnimation(frameRef, (frame) => {
    gsap.fromTo(
      frame.querySelector('img'),
      { yPercent: -PARALLAX_SHIFT_PERCENT },
      {
        yPercent: PARALLAX_SHIFT_PERCENT,
        ease: GSAP_EASE.scrub,
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  return (
    <div ref={frameRef} className={joinClassNames(styles.frame, className)}>
      <img
        className={styles.image}
        src={image.src}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading={isPriority ? 'eager' : 'lazy'}
        fetchpriority={isPriority ? 'high' : 'auto'}
        decoding={isPriority ? 'sync' : 'async'}
      />
    </div>
  );
}
