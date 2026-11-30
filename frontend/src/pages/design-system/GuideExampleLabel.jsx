import { Stack } from '../../design-system/index.js';
import styles from './DesignSystemPage.module.css';

/** Nama komponen dan aturan pemakaiannya, ditaruh di atas setiap contoh di katalog. */
export function GuideExampleLabel({ name, rule }) {
  return (
    <Stack gap="tight">
      <code className={styles.tokenName}>{name}</code>
      <p className={styles.muted}>{rule}</p>
    </Stack>
  );
}
