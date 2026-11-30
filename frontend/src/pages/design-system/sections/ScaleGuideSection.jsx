import { SectionHeading, Stack } from '../../../design-system/index.js';
import {
  breakpointTokens,
  elevationTokens,
  layerTokens,
  radiusTokens,
  rhythmTokens,
  spacingTokens,
} from '../tokenCatalog.js';
import styles from '../DesignSystemPage.module.css';

/* Spasi (kelipatan 4 px), ritme section, radius, bayangan, lapisan, breakpoint. */
export function ScaleGuideSection() {
  return (
    <section id="skala" className={styles.topic} aria-labelledby="judul-skala">
      <Stack gap="heading">
        <SectionHeading
          id="judul-skala"
          title="Spasi, radius, elevasi, lapisan"
          lead="Semua jarak kelipatan 4 px. Jarak di dalam kelompok selalu lebih kecil dari jarak antar kelompok. Halaman datar; bayangan hanya untuk yang melayang."
        />
        <ul role="list" className={styles.tokenList} aria-label="Skala spasi">
          {spacingTokens.map((token) => (
            <li key={token} className={styles.tokenRow}>
              <code className={styles.tokenName}>{token}</code>
              <span className={styles.spaceBar} style={{ width: `var(${token})` }} />
            </li>
          ))}
        </ul>
        <ul role="list" className={styles.tokenList} aria-label="Ritme vertikal">
          {rhythmTokens.map((item) => (
            <li key={item.token} className={styles.tokenRow}>
              <code className={styles.tokenName}>{item.token}</code>
              <span className={styles.muted}>{item.use}</span>
            </li>
          ))}
        </ul>
        <ul role="list" className={styles.row} aria-label="Radius">
          {radiusTokens.map((item) => (
            <li key={item.token} className={styles.swatch}>
              <span className={styles.radiusSample} style={{ borderRadius: `var(${item.token})` }} />
              <code className={styles.tokenName}>{item.token}</code>
              <span className={styles.muted}>{item.use}</span>
            </li>
          ))}
        </ul>
        <ul role="list" className={styles.swatchGrid} aria-label="Bayangan">
          {elevationTokens.map((item) => (
            <li key={item.token} className={styles.swatch}>
              <span className={styles.shadowSample} style={{ boxShadow: `var(${item.token})` }} />
              <code className={styles.tokenName}>{item.token}</code>
              <span className={styles.muted}>{item.use}</span>
            </li>
          ))}
        </ul>
        <ul role="list" className={styles.tokenList} aria-label="Lapisan dan breakpoint">
          {[...layerTokens.map((item) => ({ ...item, name: item.token })), ...breakpointTokens].map((item) => (
            <li key={item.name} className={styles.tokenRow}>
              <code className={styles.tokenName}>
                {item.name}: {item.value}
              </code>
              <span className={styles.muted}>{item.use}</span>
            </li>
          ))}
        </ul>
      </Stack>
    </section>
  );
}
