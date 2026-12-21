import { joinClassNames } from '../../joinClassNames.js';
import { ScrollReveal } from '../ScrollReveal/ScrollReveal.jsx';
import styles from './NumberedList.module.css';

/**
 * Daftar langkah bernomor bergaya Swiss: nomor kecil, garis tipis di atas, teks besar. Hanya untuk
 * urutan sungguhan (alur pengajuan); daftar setara memakai SummaryList. Muncul bergantian saat masuk layar.
 * `items`: { id, title, description?, ticketExample? }[]; `ticketExample` tampil dalam huruf mono,
 * ciri khas situs yang hanya dipakai di tempat yang berkaitan dengan tiket.
 */
export function NumberedList({ items, label, className }) {
  return (
    <ScrollReveal
      as="ol"
      staggerChildren
      aria-label={label}
      className={joinClassNames(styles.numberedList, className)}
      style={{ '--item-count': items.length }}
    >
      {items.map((item, index) => (
        <li key={item.id} className={styles.item}>
          <span className={styles.number} aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className={styles.title}>{item.title}</span>
          {item.description && <span className={styles.description}>{item.description}</span>}
          {item.ticketExample && (
            <span className={styles.ticketExample}>
              Contoh: <code className={styles.ticketCode}>{item.ticketExample}</code>
            </span>
          )}
        </li>
      ))}
    </ScrollReveal>
  );
}
