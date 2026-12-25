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
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                className={joinClassNames(styles.link, isActive && styles.active)}
                href={`#${item.id}`}
                aria-current={isActive ? 'true' : undefined}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
