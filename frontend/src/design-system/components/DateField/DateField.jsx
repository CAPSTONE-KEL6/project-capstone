import { useRef } from 'react';
import { CalendarBlank } from '@phosphor-icons/react';
import { FormField } from '../FormField/FormField.jsx';
import styles from './DateField.module.css';

function toIsoDate(shortDate) {
  const match = /^(\d{2})\/(\d{2})\/(\d{2})$/.exec(shortDate);
  return match ? `20${match[3]}-${match[2]}-${match[1]}` : '';
}

function toShortDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return isoDate ? `${day}/${month}/${year.slice(2)}` : '';
}

/**
 * Pilihan tanggal dari kalender bawaan perangkat, selalu tampil sebagai dd/mm/yy apa pun bahasa browsernya.
 * Kalender terbuka saat kolom atau ikonnya diklik; pengguna keyboard tetap bisa mengetik tanggalnya.
 * `value` dan `onValueChange` memakai teks dd/mm/yy; `min` memakai yyyy-mm-dd.
 */
export function DateField({ label, hint, error, isOptional, className, value, min, onValueChange, ...inputProps }) {
  const pickerRef = useRef(null);

  function openCalendar() {
    try {
      pickerRef.current?.showPicker();
    } catch {
      // Browser lama tanpa showPicker: tanggal tetap bisa diketik.
    }
  }

  return (
    <FormField label={label} hint={hint} error={error} isOptional={isOptional} className={className}>
      {(controlProps) => (
        <div className={styles.wrapper}>
          <input
            ref={pickerRef}
            type="date"
            className={styles.picker}
            value={toIsoDate(value)}
            min={min}
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => onValueChange(toShortDate(event.target.value))}
          />
          {/* inputMode "none": di ponsel yang muncul kalender, bukan keyboard. */}
          <input
            className={styles.input}
            {...controlProps}
            {...inputProps}
            value={value}
            inputMode="none"
            autoComplete="off"
            placeholder="dd/mm/yy"
            maxLength={10}
            onClick={openCalendar}
            onChange={(event) => onValueChange(event.target.value)}
          />
          <button type="button" className={styles.toggle} aria-label={`Buka kalender ${label}`} onClick={openCalendar}>
            <CalendarBlank aria-hidden="true" />
          </button>
        </div>
      )}
    </FormField>
  );
}
