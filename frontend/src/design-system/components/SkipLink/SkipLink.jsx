import styles from './SkipLink.module.css';

/** Tautan pertama di halaman agar pengguna keyboard bisa melewati navigasi. */
export function SkipLink({ targetId = 'konten-utama' }) {
  return (
    <a className={styles.skipLink} href={`#${targetId}`}>
      Lewati ke konten utama
    </a>
  );
}
