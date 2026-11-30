import { CheckCircle, Info, WarningCircle } from '@phosphor-icons/react';
import { joinClassNames } from '../../joinClassNames.js';
import styles from './Alert.module.css';

const TONES = {
  info: { className: styles.toneInfo, Icon: Info, role: 'status' },
  success: { className: styles.toneSuccess, Icon: CheckCircle, role: 'status' },
  danger: { className: styles.toneDanger, Icon: WarningCircle, role: 'alert' },
};

/** Pesan status. Warna selalu disertai ikon dan teks, tidak mengandalkan warna saja. */
export function Alert({ tone = 'info', children }) {
  const { className, Icon, role } = TONES[tone];

  return (
    <div role={role} className={joinClassNames(styles.alert, className)}>
      <Icon className={styles.icon} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
