import { useState } from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { Alert, Button, TextField } from '../../design-system/index.js';
import { fetchTicketStatus } from './fetchTicketStatus.js';
import { TicketStatusResult } from './TicketStatusResult.jsx';
import styles from './TicketStatusForm.module.css';

const EMPTY_FIELDS_MESSAGE = 'Isi nomor tiket dan kode akses dari email konfirmasi.';

export function TicketStatusForm({ initialTicketNumber = '', initialAccessCode = '' }) {
  const [ticketNumber, setTicketNumber] = useState(initialTicketNumber);
  const [accessCode, setAccessCode] = useState(initialAccessCode);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [ticket, setTicket] = useState(null);

  async function checkStatus(event) {
    event.preventDefault();
    setTicket(null);

    if (!ticketNumber.trim() || !accessCode.trim()) {
      setErrorMessage(EMPTY_FIELDS_MESSAGE);
      return;
    }

    setErrorMessage('');
    setIsLoading(true);
    try {
      setTicket(await fetchTicketStatus({ ticketNumber, accessCode }));
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.ticketStatus}>
      <form className={styles.form} onSubmit={checkStatus} noValidate>
        <TextField
          label="Nomor tiket"
          placeholder="IBB-2611-0001"
          autoComplete="off"
          value={ticketNumber}
          onChange={(event) => setTicketNumber(event.target.value)}
        />
        <TextField
          label="Kode akses"
          hint="Ada di email konfirmasi setelah Anda mengajukan kebutuhan."
          autoComplete="off"
          value={accessCode}
          onChange={(event) => setAccessCode(event.target.value)}
        />
        <Button type="submit" isLoading={isLoading} leadingIcon={<MagnifyingGlass />}>
          {isLoading ? 'Memeriksa status' : 'Cek Status'}
        </Button>
      </form>

      {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}
      {ticket && <TicketStatusResult ticket={ticket} />}
    </div>
  );
}
