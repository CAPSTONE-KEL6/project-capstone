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
 * Judul section besar + satu kalimat pengantar opsional, selalu rata kiri kecuali judul pendek tanpa
 * isi panjang (`align="center"`). Garis Mantis pendek di atas judul tergambar dari kiri saat section
 * masuk layar: penanda awal section yang sama di seluruh situs.
 * `action`: satu tombol atau tautan ke halaman detail, sejajar di kanan judul pada layar lebar.
 * `id` dipakai Section lewat `labelledBy`.
 */
export function SectionHeading({ id, title, lead, headingLevel = 'h2', align = 'start', action, className }) {
  const HeadingTag = headingLevel;
  const headingRef = useRef(null);

  useScrollAnimation(headingRef, (heading) => {
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: heading, start: SCROLL_TRIGGER_START, once: true },
    });
    timeline
      .from(heading.querySelector('[data-accent-rule]'), {
        scaleX: 0,
        duration: DURATION_SECONDS.draw,
        ease: GSAP_EASE.emphasized,
      })
      .from(
        heading.querySelectorAll('[data-heading-text]'),
        { autoAlpha: 0, y: REVEAL_OFFSET_PX, duration: DURATION_SECONDS.reveal, ease: GSAP_EASE.emphasized, stagger: STAGGER_SECONDS },
        0,
      );
  });

  return (
    <div
      ref={headingRef}
      className={joinClassNames(styles.sectionHeading, action && styles.withAction, ALIGN_CLASS_NAMES[align], className)}
    >
      <div className={styles.text}>
        <span className={styles.accentRule} data-accent-rule aria-hidden="true" />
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
