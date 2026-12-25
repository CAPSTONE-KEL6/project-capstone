import { partners } from '../../content/companyProfile.js';
import styles from './PartnerList.module.css';

/* Semua mitra sebagai logo berwarna, tanpa kotak dan keterangan; tanpa file logo tampil sebagai nama. */
export function PartnerList() {
  return (
    <ul role="list" className={styles.list}>
      {partners.map((partner) => (
        <li key={partner.name} className={styles.partner}>
          {partner.logo ? (
            <img
              className={styles.logo}
              src={partner.logo.src}
              width={partner.logo.width}
              height={partner.logo.height}
              alt={partner.logo.showsName ? '' : partner.name}
            />
          ) : null}
          {(!partner.logo || partner.logo.showsName) && <span className={styles.name}>{partner.name}</span>}
        </li>
      ))}
    </ul>
  );
}
