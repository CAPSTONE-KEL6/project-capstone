import { Link } from 'react-router';
import { joinClassNames } from '../../../design-system/index.js';
import styles from './HeroFields.module.css';

const TONE_CLASS_NAMES = { blue: styles.blue, green: styles.green, navy: styles.navy, lime: styles.lime };

/* Empat ubin foto berwarna; setiap ubin menuju halaman bidangnya. */
export function HeroFields({ fields }) {
  return (
    <ul role="list" className={styles.fields} aria-label="Bidang kerja">
      {fields.map(({ id, label, tone, image, to }) => (
        <li key={id}>
          <Link className={joinClassNames(styles.field, TONE_CLASS_NAMES[tone])} to={to}>
            <img src={image.src} width={image.width} height={image.height} alt="" />
            <span className={styles.label}>{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
