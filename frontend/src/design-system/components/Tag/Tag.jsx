import styles from './Tag.module.css';

/** Label kategori yang berisi informasi nyata (mis. kegunaan produk), bukan hiasan. */
export function Tag({ children }) {
  return <span className={styles.tag}>{children}</span>;
}
