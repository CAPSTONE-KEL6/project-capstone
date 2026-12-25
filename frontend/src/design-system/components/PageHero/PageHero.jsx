import { motion } from 'motion/react';
import { joinClassNames } from '../../joinClassNames.js';
import { DURATION_SECONDS, EASING, REVEAL_OFFSET_PX, STAGGER_SECONDS } from '../../tokens/motion.js';
import { Breadcrumb } from '../Breadcrumb/Breadcrumb.jsx';
import { Container } from '../Container/Container.jsx';
import { InteractiveGrid } from '../InteractiveGrid/InteractiveGrid.jsx';
import { SplitHeading } from '../SplitHeading/SplitHeading.jsx';
import styles from './PageHero.module.css';

const LEAD_DELAY_SECONDS = STAGGER_SECONDS * 4;

/**
 * Pembuka halaman dalam (Tentang, Produk, Layanan): gradasi palet dengan tepi bawah melengkung seperti
 * hero beranda, breadcrumb, judul, dan satu kalimat di kiri, foto di kanan. Dipasang di bawah header
 * transparan (PublicLayout `hasHeroUnderHeader`).
 * - `images`: satu atau dua { src, width, height, alt }; dua foto tersusun selang-seling
 * - `headingLevel`: h1 di halaman; level lain hanya untuk contoh di katalog
 */
export function PageHero({ id, title, lead, images = [], breadcrumbs, headingLevel = 'h1' }) {
  return (
    <section className={styles.pageHero} aria-labelledby={id}>
      <InteractiveGrid isFaded />
      <Container className={styles.layout}>
        <div className={styles.content}>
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
        </div>
        <div className={joinClassNames(styles.photos, images.length > 1 && styles.photoPair)}>
          {images.map((image) => (
            <img key={image.src} src={image.src} width={image.width} height={image.height} alt={image.alt} />
          ))}
        </div>
      </Container>
    </section>
  );
}
