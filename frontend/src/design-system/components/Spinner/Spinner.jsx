import styles from './Spinner.module.css';

/** Indikator memuat. Teks status ditulis oleh pemanggil (mis. di tombol), spinner hanya visual. */
export function Spinner() {
  return <span className={styles.spinner} aria-hidden="true" />;
}
