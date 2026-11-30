import { joinClassNames } from '../../joinClassNames.js';
import styles from './Card.module.css';

const PADDING_CLASS_NAMES = {
  compact: styles.paddingCompact,
  default: styles.paddingDefault,
};

const TONE_CLASS_NAMES = {
  white: styles.toneWhite,
  navy: styles.toneNavy,
};

/**
 * Permukaan kartu dasar: garis tipis, radius kartu, tanpa bayangan (halaman datar, DESIGN.md).
 * `tone="navy"` untuk panel kontras di section terang (mis. kontak di samping formulir).
 * Kartu bergambar memakai FeatureCard; kartu ikon layanan memakai ServiceCard.
 */
export function Card({ as: ElementTag = 'div', padding = 'default', tone = 'white', className, children, ...rest }) {
  return (
    <ElementTag
      className={joinClassNames(styles.card, PADDING_CLASS_NAMES[padding], TONE_CLASS_NAMES[tone], className)}
      {...rest}
    >
      {children}
    </ElementTag>
  );
}
