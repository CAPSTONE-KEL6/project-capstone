import { useRef } from 'react';
import { gsap } from '../../animation/gsapRuntime.js';
import { useScrollAnimation } from '../../animation/useScrollAnimation.js';
import { DURATION_SECONDS, GSAP_EASE, REVEAL_OFFSET_PX, STAGGER_SECONDS } from '../../tokens/motion.js';
import styles from './ProcessSteps.module.css';

/**
 * Langkah berurutan bernomor dengan penjelasan singkat. Garis penghubung tergambar mengikuti scroll,
 * dan setiap langkah muncul saat garis mencapainya: urutan gerak sama dengan urutan proses.
 * `steps`: { id, title, description }.
 */
export function ProcessSteps({ steps, label }) {
  const processRef = useRef(null);

  useScrollAnimation(processRef, (process) => {
    const scrollRange = { trigger: process, start: 'top 80%', end: 'bottom 60%' };
    gsap.from(process.querySelector('[data-connector]'), {
      scaleX: 0,
      ease: GSAP_EASE.scrub,
      scrollTrigger: { ...scrollRange, scrub: true },
    });
    gsap.from(process.querySelectorAll('[data-step]'), {
      autoAlpha: 0,
      y: REVEAL_OFFSET_PX,
      duration: DURATION_SECONDS.reveal,
      ease: GSAP_EASE.emphasized,
      stagger: STAGGER_SECONDS * 3,
      scrollTrigger: { ...scrollRange, once: true },
    });
  });

  return (
    <div ref={processRef} className={styles.processSteps} style={{ '--step-count': steps.length }}>
      <span className={styles.connector} data-connector aria-hidden="true" />
      <ol className={styles.stepList} aria-label={label}>
        {steps.map((step, index) => (
          <li key={step.id} className={styles.step} data-step>
            <span className={styles.marker} aria-hidden="true" />
            <span className={styles.number} aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className={styles.title}>{step.title}</h3>
            {step.description && <p className={styles.description}>{step.description}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}
