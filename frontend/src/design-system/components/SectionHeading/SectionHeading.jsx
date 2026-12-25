import { useRef } from 'react';
import { joinClassNames } from '../../joinClassNames.js';
import { gsap } from '../../animation/gsapRuntime.js';
import { useScrollAnimation } from '../../animation/useScrollAnimation.js';
import { DURATION_SECONDS, GSAP_EASE, REVEAL_OFFSET_PX, SCROLL_TRIGGER_START, STAGGER_SECONDS } from '../../tokens/motion.js';
import styles from './SectionHeading.module.css';

const ALIGN_CLASS_NAMES = {
  start: styles.alignStart,
  center: styles.alignCenter,
};

/**
 * Judul section besar + satu kalimat pengantar opsional, rata kiri secara bawaan. Tanpa label di atas
 * judul dan tanpa frasa berwarna; keduanya hanya milik hero. Muncul pelan saat section masuk layar.
 * `action`: satu tombol atau tautan ke halaman detail, sejajar di kanan judul pada layar lebar.
 * `id` dipakai Section lewat `labelledBy`.
 */
export function SectionHeading({ id, title, lead, headingLevel = 'h2', align = 'start', action, className }) {
  const HeadingTag = headingLevel;
  const headingRef = useRef(null);

  useScrollAnimation(headingRef, (heading) => {
    gsap.from(heading.querySelectorAll('[data-heading-text]'), {
      autoAlpha: 0,
      y: REVEAL_OFFSET_PX,
      duration: DURATION_SECONDS.reveal,
      ease: GSAP_EASE.emphasized,
      stagger: STAGGER_SECONDS,
      scrollTrigger: { trigger: heading, start: SCROLL_TRIGGER_START, once: true },
    });
  });

  return (
    <div
      ref={headingRef}
      className={joinClassNames(styles.sectionHeading, action && styles.withAction, ALIGN_CLASS_NAMES[align], className)}
    >
      <div className={styles.text}>
        <HeadingTag id={id} className={styles.title} data-heading-text>
          {title}
        </HeadingTag>
        {lead && (
          <p className={styles.lead} data-heading-text>
            {lead}
          </p>
        )}
      </div>
      {action && (
        <div className={styles.action} data-heading-text>
          {action}
        </div>
      )}
    </div>
  );
}
