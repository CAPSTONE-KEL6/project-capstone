import { joinClassNames } from '../../joinClassNames.js';
import styles from './Stack.module.css';

const GAP_CLASS_NAMES = {
  tight: styles.gapTight,
  default: styles.gapDefault,
  loose: styles.gapLoose,
  heading: styles.gapHeading,
};

/**
 * Susunan vertikal dengan jarak dari skala 8 px. Jarak di dalam kelompok selalu lebih kecil dari
 * jarak antar kelompok: `tight` 8 px (di dalam satu kelompok), `default` 24 px (antar kelompok),
 * `loose` 48 px (antar blok besar), `heading` 48 sampai 64 px (judul section ke isinya).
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
