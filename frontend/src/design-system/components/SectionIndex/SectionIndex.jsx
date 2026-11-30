import { joinClassNames } from '../../joinClassNames.js';
import styles from './SectionIndex.module.css';

/**
 * Daftar isi yang menempel di sisi halaman panjang (mis. enam layanan). Item yang sedang dibaca
 * ditandai garis Mantis dan huruf tebal, bukan warna saja. Hanya tampil di layar lebar; di ponsel
 * pengunjung cukup menggulir.
 * `items`: { id, label }[]; `activeId`: id yang sedang terlihat.
 */
export function SectionIndex({ label, items, activeId, className }) {
  return (
    <nav className={joinClassNames(styles.sectionIndex, className)} aria-label={label}>
      <ol className={styles.list}>
        {items.map((item, index) => {
          const isActive = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                className={joinClassNames(styles.link, isActive && styles.active)}
                href={`#${item.id}`}
                aria-current={isActive ? 'true' : undefined}
              >
                <span className={styles.number} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {item.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
