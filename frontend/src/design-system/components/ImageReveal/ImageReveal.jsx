import { useRef } from 'react';
import { joinClassNames } from '../../joinClassNames.js';
import { gsap } from '../../animation/gsapRuntime.js';
import { useScrollAnimation } from '../../animation/useScrollAnimation.js';
import { DURATION_SECONDS, GSAP_EASE, IMAGE_REVEAL_SCALE, SCROLL_TRIGGER_START } from '../../tokens/motion.js';
import styles from './ImageReveal.module.css';

/**
 * Foto yang terbuka dari bawah ke atas (clip-path) sambil sedikit mengecil ke ukuran aslinya saat
 * masuk layar. `playOn="load"` untuk gambar di layar pertama. Tanpa gerak, foto langsung tampil.
 * `image`: { src, width, height, alt }; `isPriority` untuk gambar hero.
 */
export function ImageReveal({ image, playOn = 'scroll', isPriority = false, delay = 0, className }) {
  const frameRef = useRef(null);

  useScrollAnimation(frameRef, (frame) => {
    const timeline = gsap.timeline({
      delay,
      scrollTrigger: playOn === 'scroll' ? { trigger: frame, start: SCROLL_TRIGGER_START, once: true } : undefined,
    });
    timeline
      .from(frame, { clipPath: 'inset(100% 0% 0% 0%)', duration: DURATION_SECONDS.imageReveal, ease: GSAP_EASE.emphasized })
      .from(
        frame.querySelector('img'),
        { scale: IMAGE_REVEAL_SCALE, duration: DURATION_SECONDS.imageReveal, ease: GSAP_EASE.emphasized },
        0,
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
        decoding="async"
      />
    </div>
  );
}
