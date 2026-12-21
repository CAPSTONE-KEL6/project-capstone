import { useEffect, useId, useRef } from 'react';
import { X } from '@phosphor-icons/react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock.js';
import styles from './Dialog.module.css';

/**
 * Dialog modal berbasis <dialog> bawaan browser: fokus terkunci di dalam, Escape menutup,
 * dan fokus kembali ke pemicu setelah ditutup. Klik di luar panel juga menutup.
 */
export function Dialog({ isOpen, onClose, title, description, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  useBodyScrollLock(isOpen);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    }
    if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  function closeOnEscape(event) {
    event.preventDefault();
    onClose();
  }

  function closeOnBackdropClick(event) {
    if (event.target === dialogRef.current) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={closeOnEscape}
      onClick={closeOnBackdropClick}
    >
      <div className={styles.panel}>
        <div className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <button type="button" className={styles.closeButton} aria-label="Tutup" onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        </div>
        {description && (
          <p id={descriptionId} className={styles.description}>
            {description}
          </p>
        )}
        {isOpen && children}
      </div>
    </dialog>
  );
}
