import { joinClassNames } from '../../joinClassNames.js';
import styles from './PartnerLogo.module.css';

/**
 * Logo mitra dalam kotak berukuran tetap. Abu-abu secara default dan berwarna saat disorot,
 * agar deretan logo tenang dibaca tetapi tetap bisa dikenali. Tanpa file logo resmi (`logo` kosong),
 * nama perusahaan tampil di kotak yang sama; tidak dibuat logo tiruan.
 */
export function PartnerLogo({ name, logo, className }) {
  return (
    <span className={joinClassNames(styles.partnerLogo, className)}>
      {logo ? (
        <img
          className={styles.image}
          src={logo.src}
          width={logo.width}
          height={logo.height}
          alt={name}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <span className={styles.name}>{name}</span>
      )}
    </span>
  );
}
