import {
  Card,
  ParallaxImage,
  ScrollReveal,
  SectionHeading,
  SplitHeading,
  Stack,
} from '../../../design-system/index.js';
import { about } from '../../../content/companyProfile.js';
import { GuideExampleLabel } from '../GuideExampleLabel.jsx';
import { motionTokens } from '../tokenCatalog.js';
import styles from '../DesignSystemPage.module.css';

const REVEAL_SAMPLES = ['Pengembangan Perangkat Lunak', 'IT Infrastructure', 'Solusi IoT'];

/*
 * Gerak dengan GSAP + ScrollTrigger (scroll) dan motion (masuk halaman, menu, tilt). Semua lewat
 * komponen design system dan token motion.js; semuanya berhenti bila sistem meminta reduced motion.
 */
export function MotionGuideSection() {
  return (
    <section id="gerak" className={styles.topic} aria-labelledby="judul-gerak">
      <Stack gap="heading">
        <SectionHeading
          id="judul-gerak"
          title="Gerak"
          lead="Gerak hanya untuk mengarahkan mata: judul pembuka, isi yang baru masuk layar, angka nyata, dan perpindahan halaman. Tidak ada gerak berulang tanpa henti selain marquee yang bisa dijeda."
        />
        <ul role="list" className={styles.tokenList}>
          {motionTokens.map((item) => (
            <li key={item.name} className={styles.tokenRow}>
              <code className={styles.tokenName}>
                {item.name}: {item.value}
              </code>
              <span className={styles.muted}>{item.use}</span>
            </li>
          ))}
        </ul>
        <GuideExampleLabel name="SplitHeading" rule='Judul naik baris demi baris (jeda 0,12 s per baris). Satu kali per layar, untuk h1 halaman. playOn="scroll" untuk contoh ini.' />
        <SplitHeading as="p" text="Teknologi yang relevan. Solusi yang tepat guna." playOn="scroll" className={styles.demoHeading} />
        <GuideExampleLabel name="ScrollReveal staggerChildren" rule="Naik 24 px dan memudar sekali saat masuk layar (expo.out, 0,9 s); anak muncul bergantian 0,08 s." />
        <ScrollReveal staggerChildren className={styles.row}>
          {REVEAL_SAMPLES.map((sample) => (
            <Card key={sample} padding="compact">
              {sample}
            </Card>
          ))}
        </ScrollReveal>
        <GuideExampleLabel name="ParallaxImage" rule="Foto bergeser 4% lebih lambat dari scroll, sangat halus. Hanya untuk foto PageHero dan split di halaman detail." />
        <ParallaxImage className={styles.parallaxDemo} image={about.image} />
        <GuideExampleLabel
          name="SiteHeader, PageTransition, ImageReveal, HorizontalGallery, CountUp"
          rule="Header menyusut menjadi kapsul mengikuti scroll. Halaman memudar saat berpindah. Foto terbuka dengan clip-path saat masuk layar. Galeri layanan beranda ter-pin dan bergeser ke samping. Angka fakta menghitung naik. Tidak ada gerak yang berulang terus."
        />
      </Stack>
    </section>
  );
}
