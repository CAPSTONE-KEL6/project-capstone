import { CaretDown } from '@phosphor-icons/react';
import { FormField } from '../FormField/FormField.jsx';
import styles from './Select.module.css';

/**
 * Dropdown native (bisa dipakai keyboard dan pembaca layar tanpa tambahan). `options` berisi
 * { value, label }; `placeholder` menjadi pilihan kosong pertama yang tidak bisa dipilih ulang.
 */
export function Select({ label, hint, error, isOptional, options, placeholder, className, ...selectProps }) {
  return (
    <FormField label={label} hint={hint} error={error} isOptional={isOptional} className={className}>
      {(controlProps) => (
        <div className={styles.wrapper}>
          <select className={styles.select} {...controlProps} {...selectProps}>
            {placeholder && (
              <option value="" disabled={!isOptional}>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <CaretDown className={styles.caret} aria-hidden="true" />
        </div>
      )}
    </FormField>
  );
}
