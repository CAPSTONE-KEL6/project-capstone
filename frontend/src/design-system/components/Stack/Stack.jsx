import { joinClassNames } from '../../joinClassNames.js';
import styles from './Stack.module.css';

const GAP_CLASS_NAMES = {
  tight: styles.gapTight,
  default: styles.gapDefault,
  loose: styles.gapLoose,
  heading: styles.gapHeading,
};

/**
 * Susunan vertikal dengan jarak dari skala tetap. Jarak di dalam kelompok selalu lebih kecil dari
 * jarak antar kelompok: `tight` (label ke isi), `default` (antar paragraf/elemen), `loose` (antar
 * kelompok), `heading` (judul section ke isinya).
 */
export function Stack({ as: ElementTag = 'div', gap = 'default', align = 'stretch', className, children, ...rest }) {
  return (
    <ElementTag
      className={joinClassNames(styles.stack, GAP_CLASS_NAMES[gap], align === 'start' && styles.alignStart, className)}
      {...rest}
    >
      {children}
    </ElementTag>
  );
}
