import { ArrowRight } from '@phosphor-icons/react';
import { Link } from 'react-router';
import styles from './ServiceCard.module.css';

/**
 * Kartu ringkas satu layanan: nomor urut, judul, satu kalimat, tautan ke detail. Tanpa ikon atau
 * latar berwarna; saat disorot garisnya menebal ke navy dan panah bergeser. Seluruh kartu bisa diklik
 * lewat tautan di judul (area klik diperluas dengan CSS), jadi tetap satu tab stop per kartu.
 * `number`: urutan tampil, mis. "01".
 */
export function ServiceCard({ id, number, title, description, to, linkLabel }) {
  const headingId = `layanan-ringkas-${id}`;

  return (
    <article className={styles.serviceCard} aria-labelledby={headingId}>
      {number && (
        <span className={styles.number} aria-hidden="true">
          {number}
        </span>
      )}
      <h3 id={headingId} className={styles.title}>
        <Link className={styles.link} to={to}>
          {title}
        </Link>
      </h3>
      <p className={styles.description}>{description}</p>
      <span className={styles.more} aria-hidden="true">
        {linkLabel}
        <ArrowRight className={styles.arrow} />
      </span>
    </article>
  );
}
