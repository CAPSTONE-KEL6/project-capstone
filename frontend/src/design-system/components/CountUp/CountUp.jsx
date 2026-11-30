import { useRef } from 'react';
import { joinClassNames } from '../../joinClassNames.js';
import { gsap } from '../../animation/gsapRuntime.js';
import { useScrollAnimation } from '../../animation/useScrollAnimation.js';
import { DURATION_SECONDS, GSAP_EASE, SCROLL_TRIGGER_START } from '../../tokens/motion.js';

/**
 * Angka yang menghitung naik dari `from` ke `value` saat terlihat. Hanya untuk fakta nyata.
 * Pembaca layar selalu mendapat nilai akhir; angka yang bergerak disembunyikan darinya.
 */
export function CountUp({ value, from = 0, className }) {
  const counterRef = useRef(null);

  useScrollAnimation(counterRef, (counter) => {
    const visibleNumber = counter.querySelector('[data-count-display]');
    const progress = { current: from };
    visibleNumber.textContent = String(from);

    gsap.to(progress, {
      current: value,
      duration: DURATION_SECONDS.count,
      ease: GSAP_EASE.standard,
      onUpdate: () => {
        visibleNumber.textContent = String(Math.round(progress.current));
      },
      scrollTrigger: { trigger: counter, start: SCROLL_TRIGGER_START, once: true },
    });

    return () => {
      visibleNumber.textContent = String(value);
    };
  });

  return (
    <span ref={counterRef} className={joinClassNames('tabular-numbers', className)}>
      <span data-count-display aria-hidden="true">
        {value}
      </span>
      <span className="visually-hidden">{value}</span>
    </span>
  );
}
