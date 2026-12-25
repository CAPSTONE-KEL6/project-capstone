import { SectionHeading, Stack } from '../../../design-system/index.js';
import { typeScale } from '../tokenCatalog.js';
import styles from '../DesignSystemPage.module.css';

export function TypographyGuideSection() {
  return (
    <section id="tipografi" className={styles.topic} aria-labelledby="judul-tipografi">
      <Stack gap="heading">
        <SectionHeading
          id="judul-tipografi"
          title="Tipografi: Figtree"
          lead="Satu keluarga huruf. Bobot 400 untuk isi, 600 untuk judul dan tombol, 700 hanya untuk angka fakta. Baris teks paling lebar 62 karakter (--measure-text). Judul memakai kalimat biasa, tanpa huruf kapital semua."
        />
        <ul role="list" className={styles.tokenList}>
          {typeScale.map((size) => (
            <li key={size.token} className={styles.tokenRow}>
              <span style={{ fontSize: `var(${size.token})`, fontWeight: 'var(--font-weight-heading)', lineHeight: 'var(--line-height-tight)' }}>
                {size.sample}
              </span>
              <span className={styles.muted}>
                <code>{size.token}</code>: {size.use}
              </span>
            </li>
          ))}
        </ul>
      </Stack>
    </section>
  );
}
