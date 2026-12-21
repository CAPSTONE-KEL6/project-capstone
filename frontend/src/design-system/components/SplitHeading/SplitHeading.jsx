import { useRef } from 'react';
import { joinClassNames } from '../../joinClassNames.js';
import { gsap } from '../../animation/gsapRuntime.js';
import { useScrollAnimation } from '../../animation/useScrollAnimation.js';
import { DURATION_SECONDS, GSAP_EASE, LINE_STAGGER_SECONDS, SCROLL_TRIGGER_START } from '../../tokens/motion.js';
import styles from './SplitHeading.module.css';

/* Nomor baris setiap kata, dihitung dari posisi vertikalnya setelah teks dibungkus browser. */
function lineIndexOf(words) {
  const lineTops = [...new Set(words.map((word) => word.offsetTop))];
  return words.map((word) => lineTops.indexOf(word.offsetTop));
}

/**
 * Judul yang naik baris demi baris dari balik garis dasar. Dipakai untuk judul pembuka halaman,
 * satu kali per layar, agar pesan utama dibaca lebih dulu.
 * `playOn`: "load" langsung saat halaman tampil, "scroll" saat judul masuk layar.
 * Teks tetap utuh untuk pembaca layar karena tiap kata dipisah spasi biasa.
 */
export function SplitHeading({ as: HeadingTag = 'h2', id, text, playOn = 'load', delay = 0, className }) {
  const headingRef = useRef(null);
  const words = text.split(' ');

  useScrollAnimation(headingRef, (heading) => {
    const wordElements = [...heading.querySelectorAll('[data-word]')];
    const lineIndexes = lineIndexOf(wordElements);

    gsap.from(wordElements, {
      yPercent: 110,
      duration: DURATION_SECONDS.heading,
      ease: GSAP_EASE.emphasized,
      delay: (index) => delay + lineIndexes[index] * LINE_STAGGER_SECONDS,
      scrollTrigger:
        playOn === 'scroll' ? { trigger: heading, start: SCROLL_TRIGGER_START, once: true } : undefined,
    });
  });

  return (
    <HeadingTag ref={headingRef} id={id} className={joinClassNames(styles.splitHeading, className)}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span className={styles.wordMask}>
            <span className={styles.word} data-word>
              {word}
            </span>
          </span>
          {index < words.length - 1 && ' '}
        </span>
      ))}
    </HeadingTag>
  );
}
