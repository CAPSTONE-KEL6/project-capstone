import { SectionHeading, Stack } from '../../../design-system/index.js';
import { colorTokens } from '../tokenCatalog.js';
import styles from '../DesignSystemPage.module.css';

export function ColorGuideSection() {
  return (
    <section id="warna" className={styles.topic} aria-labelledby="judul-warna">
      <Stack gap="heading">
        <SectionHeading
          id="judul-warna"
          title="Warna"
          lead="Dua warna primer (navy, Mantis), satu sekunder (lime), latar putih. Mantis dan lime hanya sebagai latar dengan teks navy, tidak pernah sebagai teks di latar terang."
        />
        <ul role="list" className={styles.swatchGrid}>
          {colorTokens.map((color) => (
            <li key={color.token} className={styles.swatch}>
              <span className={styles.swatchColor} style={{ backgroundColor: `var(${color.token})` }} />
              <span className={styles.tokenName}>{color.name}</span>
              <code className={styles.muted}>{color.token}</code>
              <span className={styles.muted}>{color.role}</span>
              <span className={styles.muted}>Kontras: {color.contrast}</span>
            </li>
          ))}
        </ul>
      </Stack>
    </section>
  );
}
