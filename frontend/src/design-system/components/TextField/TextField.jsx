import { FormField } from '../FormField/FormField.jsx';
import styles from './TextField.module.css';

/** Input teks satu baris. Label, petunjuk, dan error ditangani FormField. */
export function TextField({ label, hint, error, isOptional, className, ...inputProps }) {
  return (
    <FormField label={label} hint={hint} error={error} isOptional={isOptional} className={className}>
      {(controlProps) => <input className={styles.input} {...controlProps} {...inputProps} />}
    </FormField>
  );
}
