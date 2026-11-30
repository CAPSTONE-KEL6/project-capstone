import { useId } from 'react';
import { joinClassNames } from '../../joinClassNames.js';
import styles from './FormField.module.css';

/**
 * Kerangka bersama semua field form: label yang selalu terlihat, penanda opsional, petunjuk, dan
 * pesan error yang terhubung ke kontrol lewat aria-describedby. Kontrolnya dirender oleh `children`
 * sebagai fungsi yang menerima props aksesibilitas.
 */
export function FormField({ label, hint, error, isOptional = false, className, children }) {
  const controlId = useId();
  const hintId = useId();
  const errorId = useId();
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;

  const controlProps = {
    id: controlId,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    'aria-required': isOptional ? undefined : true,
  };

  return (
    <div className={joinClassNames(styles.field, className)}>
      <label className={styles.label} htmlFor={controlId}>
        {label}
        {isOptional && <span className={styles.optionalMark}>Opsional</span>}
      </label>
      {children(controlProps)}
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
