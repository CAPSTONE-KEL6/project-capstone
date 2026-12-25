import { joinClassNames } from '../../joinClassNames.js';
import styles from './PartnerLogo.module.css';

/**
 * Logo mitra dalam kotak berukuran tetap dengan warna aslinya. `logo.showsName` menambah nama di samping
 * lambang yang tidak bertulisan. Tanpa file logo resmi (`logo` kosong), nama perusahaan tampil di kotak yang sama; tidak dibuat logo tiruan.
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
          alt={logo.showsName ? '' : name}
          loading="lazy"
          decoding="async"
        />
      ) : null}
      {(!logo || logo.showsName) && <span className={styles.name}>{name}</span>}
    </span>
  );
}
