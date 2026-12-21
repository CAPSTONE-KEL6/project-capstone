import { motion } from 'motion/react';
import { DURATION_SECONDS, EASING, LINE_STAGGER_SECONDS, REVEAL_OFFSET_PX } from '../../tokens/motion.js';
import { Container } from '../Container/Container.jsx';
import { SplitHeading } from '../SplitHeading/SplitHeading.jsx';
import styles from './HomeHero.module.css';

/* Lead, tombol, dan visual menyusul setelah baris judul selesai naik: satu entrance utama per halaman. */
const SUPPORTING_DELAY_SECONDS = LINE_STAGGER_SECONDS * 3;

function entrance(order) {
  return {
    initial: { opacity: 0, y: REVEAL_OFFSET_PX },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: DURATION_SECONDS.reveal,
      ease: EASING.emphasized,
      delay: SUPPORTING_DELAY_SECONDS + order * LINE_STAGGER_SECONDS,
    },
  };
}

/**
 * Hero beranda: split asimetris di grid 12 kolom, teks di kiri (judul, satu kalimat, satu tombol
 * utama + satu sekunder) dan visual produk di kanan. Mengisi tinggi layar tanpa pita kosong.
 * - `actions`: satu tombol utama + satu tombol sekunder
 * - `visual`: objek produk nyata, mis. ProductShowcase
 * - `headingLevel`: h1 di halaman; level lain hanya untuk contoh di katalog
 */
export function HomeHero({ id, title, lead, actions, visual, headingLevel = 'h1' }) {
  return (
    <section className={styles.hero} aria-labelledby={id}>
      <Container className={styles.layout}>
        <div className={styles.message}>
          <SplitHeading as={headingLevel} id={id} className={styles.title} text={title} />
          <motion.p className={styles.lead} {...entrance(0)}>
            {lead}
          </motion.p>
          <motion.div className={styles.actions} {...entrance(1)}>
            {actions}
          </motion.div>
        </div>
        {visual && (
          <motion.div className={styles.visual} {...entrance(2)}>
            {visual}
          </motion.div>
        )}
      </Container>
    </section>
  );
}
