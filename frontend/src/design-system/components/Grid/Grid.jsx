import { joinClassNames } from '../../joinClassNames.js';
import { ScrollReveal } from '../ScrollReveal/ScrollReveal.jsx';
import styles from './Grid.module.css';

/*
 * Preset grid 12 kolom. Halaman memilih preset, tidak menulis kolom sendiri, agar semua section
 * berbagi garis kolom yang sama:
 * - split-5-7 / split-7-5: teks 5 kolom + visual 7 kolom (atau sebaliknya)
 * - split-6-6: dua blok setara, mis. visi dan misi
 * - cards-2 / cards-3 / cards-4: kartu setara 6, 4, atau 3 kolom per kartu
 * - aside-3-9: daftar isi menempel 3 kolom + isi 9 kolom
 * Semua preset menumpuk satu kolom di ponsel; kartu menjadi dua kolom di tablet.
 */
const LAYOUT_CLASS_NAMES = {
  'split-5-7': styles.split57,
  'split-7-5': styles.split75,
  'split-6-6': styles.split66,
  'cards-2': styles.cards2,
  'cards-3': styles.cards3,
  'cards-4': styles.cards4,
  'aside-3-9': styles.aside39,
};

/**
 * `isStaggered`: anak langsung muncul bergantian saat grid masuk layar (deretan kartu). Jangan dipakai
 * untuk anak yang sudah memunculkan dirinya sendiri (FeatureCard): dua animasi masuk pada elemen yang
 * sama membuatnya tetap tersembunyi. Pakai revealDelay pada anak itu.
 */
export function Grid({
  as = 'div',
  layout = 'cards-3',
  align = 'stretch',
  isStaggered = false,
  className,
  children,
  ...rest
}) {
  const classNames = joinClassNames(
    styles.grid,
    LAYOUT_CLASS_NAMES[layout],
    align === 'center' && styles.alignCenter,
    align === 'start' && styles.alignStart,
    className,
  );

  if (isStaggered) {
    return (
      <ScrollReveal as={as} staggerChildren className={classNames} {...rest}>
        {children}
      </ScrollReveal>
    );
  }

  const ElementTag = as;
  return (
    <ElementTag className={classNames} {...rest}>
      {children}
    </ElementTag>
  );
}
