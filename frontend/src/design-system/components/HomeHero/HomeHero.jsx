import { useRef } from 'react';
import { motion } from 'motion/react';
import { gsap } from '../../animation/gsapRuntime.js';
import { useScrollAnimation } from '../../animation/useScrollAnimation.js';
import {
  DURATION_SECONDS,
  EASING,
  GSAP_EASE,
  HERO_SCROLL_AWAY,
  REVEAL_OFFSET_PX,
  STAGGER_SECONDS,
} from '../../tokens/motion.js';
import { Container } from '../Container/Container.jsx';
import { ParallaxImage } from '../ParallaxImage/ParallaxImage.jsx';
import { SplitHeading } from '../SplitHeading/SplitHeading.jsx';
import styles from './HomeHero.module.css';

/* Lead dan tombol menyusul setelah kata-kata judul selesai naik. */
const HEADING_SETTLE_STEPS = 4;

function entranceTransition(order) {
  return {
    duration: DURATION_SECONDS.slow,
    ease: EASING.emphasized,
    delay: (order + HEADING_SETTLE_STEPS) * STAGGER_SECONDS,
  };
}

/**
 * Hero beranda: foto penuh di bawah lapisan navy, judul per kata, satu kalimat, maksimal dua aksi,
 * visual produk di kanan (layar lebar saja), dan baris tagline di bawah. Isi naik dan memudar pelan
 * saat halaman di-scroll menjauhinya, menandai isi berikutnya dimulai.
 * - `actions`: satu tombol utama + satu tombol sekunder
 * - `visual`: elemen nyata produk, mis. FloatingCardStack
 * - `tagline` dan `focusAreas` (array teks) untuk baris bawah
 * - `headingLevel`: h1 di halaman; level lain hanya untuk contoh di katalog
 */
export function HomeHero({ id, title, lead, image, actions, visual, tagline, focusAreas = [], headingLevel = 'h1' }) {
  const heroRef = useRef(null);

  useScrollAnimation(heroRef, (hero) => {
    gsap.to(hero.querySelector('[data-hero-content]'), {
      ...HERO_SCROLL_AWAY,
      ease: GSAP_EASE.scrub,
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
  });

  return (
    <section ref={heroRef} className={styles.hero} aria-labelledby={id}>
      <ParallaxImage className={styles.backgroundImage} image={image} isPriority />
      <div className={styles.overlay} aria-hidden="true" />

      <Container className={styles.layout}>
        <div className={styles.message} data-hero-content>
          <SplitHeading as={headingLevel} id={id} className={styles.title} text={title} />
          <motion.p
            className={styles.lead}
            initial={{ opacity: 0, y: REVEAL_OFFSET_PX }}
            animate={{ opacity: 1, y: 0 }}
            transition={entranceTransition(1)}
          >
            {lead}
          </motion.p>
          <motion.div
            className={styles.actions}
            initial={{ opacity: 0, y: REVEAL_OFFSET_PX }}
            animate={{ opacity: 1, y: 0 }}
            transition={entranceTransition(2)}
          >
            {actions}
          </motion.div>
        </div>
        {visual && (
          <motion.div
            className={styles.visual}
            initial={{ opacity: 0, x: REVEAL_OFFSET_PX }}
            animate={{ opacity: 1, x: 0 }}
            transition={entranceTransition(3)}
          >
            {visual}
          </motion.div>
        )}
      </Container>

      {(tagline || focusAreas.length > 0) && (
        <div className={styles.taglineBar}>
          <Container className={styles.tagline}>
            {tagline && <p className={styles.taglineText}>{tagline}</p>}
            {focusAreas.length > 0 && <p className={styles.focusAreas}>{focusAreas.join(' · ')}</p>}
          </Container>
        </div>
      )}
    </section>
  );
}
