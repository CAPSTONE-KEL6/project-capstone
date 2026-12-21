import { Link } from 'react-router';
import styles from './Logo.module.css';

const LOGO_IMAGE_PATH = '/brand/logo-ibb.png';
const LOGO_SIZE_PX = 48;

/**
 * Logo resmi IBB (logo lama, keputusan pemilik). Teks nama ditampilkan di samping karena
 * tulisan di dalam file logo terlalu kecil untuk dibaca di ukuran header.
 * `isCompact`: hanya tanda logo (header kapsul); nama tetap dibaca lewat aria-label.
 */
export function Logo({ to = '/', isCompact = false }) {
  return (
    <Link className={styles.logo} to={to} aria-label="PT Indo Buana Berkah, ke beranda">
      <img
        className={styles.image}
        src={LOGO_IMAGE_PATH}
        alt=""
        width={LOGO_SIZE_PX}
        height={LOGO_SIZE_PX}
      />
      <span className={isCompact ? 'visually-hidden' : styles.wordmark}>Indo Buana Berkah</span>
    </Link>
  );
}
