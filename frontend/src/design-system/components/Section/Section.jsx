import { joinClassNames } from '../../joinClassNames.js';
import styles from './Section.module.css';

const TONE_CLASS_NAMES = {
  paper: styles.tonePaper,
  white: styles.toneWhite,
  navy: styles.toneNavy,
  mint: styles.toneMint,
  lime: styles.toneLime,
  blue: styles.toneBlue,
};

const SPACING_CLASS_NAMES = {
  compact: styles.spacingCompact,
  roomy: styles.spacingRoomy,
};

/**
 * Pembungkus section halaman. Aturan latar (DESIGN.md bagian Tata letak):
 * - `white`: bawaan untuk isi utama, memakai latar halaman (Praxeti White)
 * - `paper`: blok kerja; saat ini sewarna dengan latar halaman, dipisah oleh kartu putih di dalamnya
 * - `navy`: pernyataan singkat berhuruf besar (visi-misi); tone ini sekaligus mengganti token teks,
 *   tautan, dan cincin fokus sehingga komponen di dalamnya memakai warna untuk latar gelap
 * - `mint`, `lime`, `blue`: section berwarna selebar layar agar halaman tidak krem terus; jangan dua
 *   section berwarna sama berurutan
 * `spacing`: `roomy` untuk section isi, `compact` untuk pita pendek. `hasDivider` memberi garis atas
 * saat dua section putih berurutan.
 */
export function Section({
  id,
  tone = 'white',
  spacing = 'roomy',
  hasDivider = false,
  labelledBy,
  className,
  children,
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={joinClassNames(
        styles.section,
        TONE_CLASS_NAMES[tone],
        SPACING_CLASS_NAMES[spacing],
        hasDivider && styles.divider,
        className,
      )}
    >
      {children}
    </section>
  );
}
