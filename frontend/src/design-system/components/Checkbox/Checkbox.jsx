import { useId } from 'react';
import { joinClassNames } from '../../joinClassNames.js';
import styles from './Checkbox.module.css';

/**
 * Kotak centang native; seluruh baris adalah label sehingga target sentuhnya besar.
 * `children` adalah teks label (tanpa tautan, karena berada di dalam <label>).
 */
export function Checkbox({ error, className, children, ...inputProps }) {
  const inputId = useId();
  const errorId = useId();

  return (
    <div className={joinClassNames(styles.checkboxField, className)}>
      <label htmlFor={inputId} className={joinClassNames(styles.row, error && styles.invalid)}>
        <input
          id={inputId}
          type="checkbox"
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        <span className={styles.label}>{children}</span>
      </label>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
