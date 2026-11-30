import { useRef } from 'react';
import { gsap } from '../../animation/gsapRuntime.js';
import { useScrollAnimation } from '../../animation/useScrollAnimation.js';
import {
  DURATION_SECONDS,
  GSAP_EASE,
  REVEAL_OFFSET_PX,
  SCROLL_TRIGGER_START,
  STAGGER_SECONDS,
} from '../../tokens/motion.js';

/**
 * Memunculkan isi saat masuk layar (naik + memudar) agar mata mengikuti bagian yang baru dibaca.
 * `staggerChildren`: anak langsung muncul bergantian, dipakai untuk deretan kartu.
 * Animasi hanya sekali; tanpa gerak (reduced motion) isi langsung tampil.
 */
export function ScrollReveal({
  as: ElementTag = 'div',
  staggerChildren = false,
  delay = 0,
  className,
  children,
  ...rest
}) {
  const elementRef = useRef(null);

  useScrollAnimation(elementRef, (element) => {
    gsap.from(staggerChildren ? element.children : element, {
      autoAlpha: 0,
      y: REVEAL_OFFSET_PX,
      duration: DURATION_SECONDS.reveal,
      ease: GSAP_EASE.emphasized,
      delay,
      stagger: staggerChildren ? STAGGER_SECONDS : 0,
      scrollTrigger: { trigger: element, start: SCROLL_TRIGGER_START, once: true },
    });
  });

  return (
    <ElementTag ref={elementRef} className={className} {...rest}>
      {children}
    </ElementTag>
  );
}
