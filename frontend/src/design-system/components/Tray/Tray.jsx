import { joinClassNames } from '../../joinClassNames.js';
import styles from './Tray.module.css';

/**
 * Kartu utama tema: permukaan putih di dalam bingkai 8 px, tanpa bayangan.
 * `tone`: `white`, `tint` (gradasi hijau tipis dari bawah), atau `dark` (navy, token teks ikut berganti).
 */
export function Tray({ as: ElementTag = 'div', tone = 'white', className, faceClassName, children, ...rest }) {
  return (
    <ElementTag className={joinClassNames(styles.tray, className)} {...rest}>
      <div className={joinClassNames(styles.face, styles[tone], faceClassName)}>{children}</div>
    </ElementTag>
  );
}
