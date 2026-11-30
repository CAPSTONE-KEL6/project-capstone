import { useRef } from 'react';
import { FileText, Paperclip, X } from '@phosphor-icons/react';
import { joinClassNames } from '../../joinClassNames.js';
import { FormField } from '../FormField/FormField.jsx';
import styles from './FileField.module.css';

const BYTES_PER_KILOBYTE = 1024;
const BYTES_PER_MEGABYTE = BYTES_PER_KILOBYTE * 1024;

function formatFileSize(bytes) {
  if (bytes >= BYTES_PER_MEGABYTE) {
    return `${(bytes / BYTES_PER_MEGABYTE).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB`;
  }
  return `${Math.max(1, Math.round(bytes / BYTES_PER_KILOBYTE))} KB`;
}

/**
 * Unggah satu berkas. Input file native tetap dipakai (keyboard dan pembaca layar bekerja apa adanya),
 * tetapi transparan di atas tampilan berbahasa Indonesia, karena teks bawaan browser ("Choose File")
 * mengikuti bahasa sistem. Berkas terpilih tampil dengan nama, ukuran, dan tombol untuk membatalkannya.
 */
export function FileField({ label, hint, error, isOptional, file, onFileChange, accept, disabled, className }) {
  const inputRef = useRef(null);

  function selectFile(event) {
    onFileChange(event.target.files?.[0] ?? null);
  }

  function removeFile() {
    inputRef.current.value = '';
    onFileChange(null);
    inputRef.current.focus();
  }

  return (
    <FormField label={label} hint={hint} error={error} isOptional={isOptional} className={className}>
      {(controlProps) => (
        <div className={styles.fileField}>
          <div className={joinClassNames(styles.picker, error && styles.invalid)}>
            <input
              ref={inputRef}
              type="file"
              className={styles.input}
              accept={accept}
              disabled={disabled}
              onChange={selectFile}
              {...controlProps}
            />
            <span className={styles.pickerButton} aria-hidden="true">
              <Paperclip />
              Pilih berkas
            </span>
            <span className={styles.pickerStatus} aria-hidden="true">
              {file ? 'Ganti berkas' : 'Belum ada berkas'}
            </span>
          </div>
          {file && (
            <div className={styles.selectedFile}>
              <FileText className={styles.fileIcon} aria-hidden="true" />
              <span className={styles.fileName}>{file.name}</span>
              <span className={styles.fileSize}>{formatFileSize(file.size)}</span>
              <button
                type="button"
                className={styles.removeButton}
                onClick={removeFile}
                disabled={disabled}
                aria-label={`Hapus berkas ${file.name}`}
              >
                <X aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </FormField>
  );
}
