import { motion } from 'motion/react';
import { DURATION_SECONDS, EASING, REVEAL_OFFSET_PX, STAGGER_SECONDS } from '../../tokens/motion.js';
import { HighlightedText } from '../HighlightedText/HighlightedText.jsx';
import { InteractiveGrid } from '../InteractiveGrid/InteractiveGrid.jsx';
import styles from './HomeHero.module.css';

function entrance(order) {
  return {
    initial: { opacity: 0, y: REVEAL_OFFSET_PX },
    animate: { opacity: 1, y: 0 },
    transition: { duration: DURATION_SECONDS.slow, ease: EASING.emphasized, delay: order * STAGGER_SECONDS },
  };
}

/**
 * Hero beranda: panel gradasi gelap dengan tepi bawah melengkung dan kisi interaktif. Teks di kiri,
 * `visual` di kanan (di bawah teks pada layar sempit).
 * - `highlight`: potongan judul berwarna lime
 * - `actions`: satu tombol utama + satu tombol sekunder
 * - `visual`: isi sisi kanan, mis. HeroFields
 * - `headingLevel`: h1 di halaman; level lain hanya untuk contoh di katalog
 */
export function HomeHero({ id, title, highlight, lead, actions, visual, headingLevel: HeadingTag = 'h1' }) {
  return (
    <section className={styles.hero} aria-labelledby={id}>
      <InteractiveGrid isFaded />
      <div className={styles.layout}>
        <div className={styles.message}>
          <motion.div {...entrance(0)}>
            <HeadingTag id={id} className={styles.title}>
              <HighlightedText text={title} highlight={highlight} />
            </HeadingTag>
          </motion.div>
          <motion.p className={styles.lead} {...entrance(1)}>
            {lead}
          </motion.p>
          <motion.div className={styles.actions} {...entrance(2)}>
            {actions}
          </motion.div>
        </div>
        {visual && (
          <motion.div className={styles.visual} {...entrance(1)}>
            {visual}
          </motion.div>
        )}
      </div>
    </section>
  );
}
