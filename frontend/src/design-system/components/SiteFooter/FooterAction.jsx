import { Link } from 'react-router';
import styles from './SiteFooter.module.css';

/** Satu jalur utilitas di footer: tautan halaman (`to`) atau aksi seperti membuka dialog (`onClick`). */
export function FooterAction({ action }) {
  const ActionIcon = action.icon;
  const content = (
    <>
      <ActionIcon className={styles.actionIcon} aria-hidden="true" />
      {action.label}
    </>
  );

  if (action.to) {
    return (
      <Link className={styles.action} to={action.to}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={styles.action} onClick={action.onClick}>
      {content}
    </button>
  );
}
