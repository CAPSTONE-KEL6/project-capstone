import styles from './ContactItem.module.css';

/** Satu baris kontak: ikon, label kecil, dan isinya (teks atau tautan mailto/tel/peta). */
export function ContactItem({ icon: Icon, label, children }) {
  return (
    <div className={styles.contactItem}>
      <Icon className={styles.icon} aria-hidden="true" />
      <div>
        <p className={styles.label}>{label}</p>
        <div className={styles.value}>{children}</div>
      </div>
    </div>
  );
}
