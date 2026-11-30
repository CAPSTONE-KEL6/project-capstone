import { FormField } from '../FormField/FormField.jsx';
import styles from './Textarea.module.css';

/** Teks panjang (mis. keterangan kebutuhan). Tingginya bisa ditarik vertikal oleh pengguna. */
export function Textarea({ label, hint, error, isOptional, className, ...textareaProps }) {
  return (
    <FormField label={label} hint={hint} error={error} isOptional={isOptional} className={className}>
      {(controlProps) => <textarea className={styles.textarea} {...controlProps} {...textareaProps} />}
    </FormField>
  );
}
