import { motion } from 'motion/react';
import { DURATION_SECONDS, EASING, REVEAL_OFFSET_PX, STAGGER_SECONDS } from '../../tokens/motion.js';
import { Breadcrumb } from '../Breadcrumb/Breadcrumb.jsx';
import { Container } from '../Container/Container.jsx';
import { ParallaxImage } from '../ParallaxImage/ParallaxImage.jsx';
import { SplitHeading } from '../SplitHeading/SplitHeading.jsx';
import styles from './PageHero.module.css';

const LEAD_DELAY_SECONDS = STAGGER_SECONDS * 4;

/**
 * Pembuka halaman dalam (Tentang, Produk, Layanan): foto parallax di bawah lapisan navy, breadcrumb,
 * judul yang muncul per kata, dan satu kalimat. Lebih pendek dari hero beranda agar isi halaman cepat
 * terlihat. Dipasang di bawah header transparan (PublicLayout `hasHeroUnderHeader`).
 * `headingLevel`: h1 di halaman; level lain hanya untuk contoh di katalog.
 */
export function PageHero({ id, title, lead, image, breadcrumbs, headingLevel = 'h1' }) {
  return (
    <section className={styles.pageHero} aria-labelledby={id}>
      <ParallaxImage className={styles.backgroundImage} image={image} isPriority />
      <div className={styles.overlay} aria-hidden="true" />

      <Container className={styles.content}>
        <Breadcrumb items={breadcrumbs} />
        <SplitHeading as={headingLevel} id={id} className={styles.title} text={title} />
        {lead && (
          <motion.p
            className={styles.lead}
            initial={{ opacity: 0, y: REVEAL_OFFSET_PX }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SECONDS.slow, ease: EASING.emphasized, delay: LEAD_DELAY_SECONDS }}
          >
            {lead}
          </motion.p>
        )}
      </Container>
    </section>
  );
}
