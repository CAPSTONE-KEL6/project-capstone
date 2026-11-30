import { useEffect, useRef, useState } from 'react';
import { ArrowCounterClockwise, CheckCircle, Copy, MagnifyingGlass } from '@phosphor-icons/react';
import { Button, joinClassNames } from '../../design-system/index.js';
import { useTicketStatusDialog } from '../ticket-status/useTicketStatusDialog.js';
import styles from './InquirySuccess.module.css';

/**
 * Tampilan setelah inquiry diterima: nomor tiket dan kode akses ditampilkan besar dengan ajakan
 * menyimpannya, karena keduanya satu-satunya kunci untuk cek status tanpa akun.
 */
export function InquirySuccess({ ticket, onStartNewInquiry }) {
  const { openTicketStatus } = useTicketStatusDialog();
  const headingRef = useRef(null);
  const [copyMessage, setCopyMessage] = useState('');

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  async function copyTicket() {
    try {
      await navigator.clipboard.writeText(
        `Nomor tiket: ${ticket.ticketNumber}\nKode akses: ${ticket.accessCode}`,
      );
      setCopyMessage('Nomor tiket dan kode akses sudah disalin.');
    } catch {
      setCopyMessage('Browser tidak mengizinkan penyalinan. Catat nomor dan kode di atas secara manual.');
    }
  }

  return (
    <section className={styles.success} aria-labelledby="judul-inquiry-terkirim">
      <CheckCircle className={styles.icon} weight="duotone" aria-hidden="true" />
      <h3 id="judul-inquiry-terkirim" ref={headingRef} tabIndex={-1} className={styles.title}>
        Permintaan Anda sudah kami terima
      </h3>
      <p className={styles.text}>
        Simpan nomor tiket dan kode akses ini untuk cek status. Email konfirmasi juga dikirim ke{' '}
        <strong>{ticket.email}</strong>.
      </p>

      <dl className={styles.credentials}>
        <div className={styles.credential}>
          <dt className={styles.credentialLabel}>Nomor tiket</dt>
          <dd className={joinClassNames(styles.credentialValue, 'tabular-numbers')}>{ticket.ticketNumber}</dd>
        </div>
        <div className={styles.credential}>
          <dt className={styles.credentialLabel}>Kode akses</dt>
          <dd className={joinClassNames(styles.credentialValue, 'tabular-numbers')}>{ticket.accessCode}</dd>
        </div>
      </dl>

      <div className={styles.actions}>
        <Button
          leadingIcon={<MagnifyingGlass />}
          onClick={() =>
            openTicketStatus({ ticketNumber: ticket.ticketNumber, accessCode: ticket.accessCode })
          }
        >
          Cek Status Tiket
        </Button>
        <Button variant="secondary" leadingIcon={<Copy />} onClick={copyTicket}>
          Salin nomor dan kode
        </Button>
        <Button variant="secondary" leadingIcon={<ArrowCounterClockwise />} onClick={onStartNewInquiry}>
          Ajukan kebutuhan lain
        </Button>
      </div>
      <p className={styles.copyMessage} role="status">
        {copyMessage}
      </p>
    </section>
  );
}
