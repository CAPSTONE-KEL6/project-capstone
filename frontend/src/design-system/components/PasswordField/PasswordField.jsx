import { useEffect, useRef, useState } from 'react';
import { Eye, EyeSlash } from '@phosphor-icons/react';
import { FormField } from '../FormField/FormField.jsx';
import styles from './PasswordField.module.css';

/**
 * Input password dengan tombol mata untuk melihat atau menyembunyikan isinya. Selalu mulai tersembunyi,
 * dan disembunyikan lagi saat formulirnya dikirim. Label, petunjuk, dan error ditangani FormField.
 */
export function PasswordField({ label, hint, error, className, ...inputProps }) {
  const inputRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const ToggleIcon = isVisible ? EyeSlash : Eye;

  useEffect(() => {
    const form = inputRef.current?.form;
    const hide = () => setIsVisible(false);
    form?.addEventListener('submit', hide);
    return () => form?.removeEventListener('submit', hide);
  }, []);

  return (
    <FormField label={label} hint={hint} error={error} className={className}>
      {(controlProps) => (
        <div className={styles.wrapper}>
          <input
            ref={inputRef}
            className={styles.input}
            {...controlProps}
            {...inputProps}
            type={isVisible ? 'text' : 'password'}
            autoCapitalize="none"
            spellCheck={false}
          />
          <button
            type="button"
            className={styles.toggle}
            aria-label={isVisible ? 'Sembunyikan password' : 'Lihat password'}
            aria-controls={controlProps.id}
            onClick={() => setIsVisible((current) => !current)}
          >
            <ToggleIcon aria-hidden="true" />
          </button>
        </div>
      )}
    </FormField>
  );
}
