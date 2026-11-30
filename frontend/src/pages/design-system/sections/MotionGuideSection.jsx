import {
  Card,
  Grid,
  ParallaxImage,
  ScrollReveal,
  SectionHeading,
  SplitHeading,
  Stack,
  TiltSurface,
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
        <GuideExampleLabel name="SplitHeading" rule='Judul per kata. Satu kali per layar, untuk h1 halaman. playOn="scroll" untuk contoh ini.' />
        <SplitHeading as="p" text="Teknologi yang relevan. Solusi yang tepat guna." playOn="scroll" className={styles.demoHeading} />
        <GuideExampleLabel name="ScrollReveal staggerChildren" rule="Naik 24 px dan memudar sekali saat masuk layar; anak muncul bergantian 0,08 s." />
        <ScrollReveal staggerChildren className={styles.row}>
          {REVEAL_SAMPLES.map((sample) => (
            <Card key={sample} padding="compact">
              {sample}
            </Card>
          ))}
        </ScrollReveal>
        <Grid layout="split-6-6">
          <Stack gap="default">
            <GuideExampleLabel name="ParallaxImage" rule="Foto besar bergeser 10% lebih lambat dari scroll. Hanya untuk hero dan split." />
            <ParallaxImage className={styles.parallaxDemo} image={about.image} />
          </Stack>
          <Stack gap="default">
            <GuideExampleLabel name="TiltSurface" rule="Miring mengikuti kursor (mouse saja). Hanya untuk kartu produk di hero." />
            <TiltSurface className={styles.tiltDemo}>Gerakkan kursor di sini</TiltSurface>
          </Stack>
        </Grid>
        <GuideExampleLabel
          name="PageTransition, SectionHeading, CountUp, Marquee"
          rule="Perpindahan halaman memudar (lihat lewat navbar). Garis aksen judul tergambar, angka fakta menghitung naik, dan marquee mitra bisa dijeda: contohnya ada di bagian pola."
        />
      </Stack>
    </section>
  );
}
