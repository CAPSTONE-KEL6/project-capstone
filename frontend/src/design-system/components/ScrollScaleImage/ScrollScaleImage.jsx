import { useRef } from 'react';
import { joinClassNames } from '../../joinClassNames.js';
import { gsap } from '../../animation/gsapRuntime.js';
import { useScrollAnimation } from '../../animation/useScrollAnimation.js';
import { GSAP_EASE, SCROLL_SCALE_FROM } from '../../tokens/motion.js';
import styles from './ScrollScaleImage.module.css';

/**
 * Foto lebar yang membesar pelan dari sedikit lebih kecil ke ukuran penuh mengikuti scroll, memberi
 * kesan masuk ke ruang. Hanya transform; tanpa gerak foto tampil penuh.
 * `image`: { src, width, height, alt }.
 */
export function ScrollScaleImage({ image, className }) {
  const frameRef = useRef(null);

  useScrollAnimation(frameRef, (frame) => {
    gsap.fromTo(
      frame,
      { scale: SCROLL_SCALE_FROM },
      {
        scale: 1,
        ease: GSAP_EASE.scrub,
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'center center', scrub: true },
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
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
