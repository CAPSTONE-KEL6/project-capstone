import { Link } from 'react-router';
import { joinClassNames } from '../../joinClassNames.js';
import { ImageReveal } from '../ImageReveal/ImageReveal.jsx';
import styles from './MediaTile.module.css';

const RATIO_CLASS_NAMES = {
  portrait: styles.ratioPortrait,
  landscape: styles.ratioLandscape,
};

/**
 * Ubin gambar besar dengan keterangan pendek di bawahnya; seluruh ubin satu tautan. Gambar terbuka
 * saat masuk layar (ImageReveal). Saat disorot hanya keterangan yang bergaris bawah, tanpa skala.
 * `meta`: satu kata atau frasa pendek (mis. kategori produk), boleh kosong.
 */
export function MediaTile({ image, title, meta, to, ratio = 'portrait', className }) {
  return (
    <Link className={joinClassNames(styles.mediaTile, className)} to={to}>
      <ImageReveal className={joinClassNames(styles.media, RATIO_CLASS_NAMES[ratio])} image={image} />
      <span className={styles.caption}>
        <span className={styles.title}>{title}</span>
        {meta && <span className={styles.meta}>{meta}</span>}
      </span>
    </Link>
  );
}
