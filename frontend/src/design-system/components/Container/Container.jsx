import { joinClassNames } from '../../joinClassNames.js';
import styles from './Container.module.css';

const WIDTH_CLASS_NAMES = {
  default: styles.widthDefault,
  narrow: styles.widthNarrow,
};

export function Container({ width = 'default', className, children }) {
  return (
    <div className={joinClassNames(styles.container, WIDTH_CLASS_NAMES[width], className)}>
      {children}
    </div>
  );
}
