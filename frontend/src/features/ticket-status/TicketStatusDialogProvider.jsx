import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dialog } from '../../design-system/index.js';
import { TicketStatusDialogContext } from './ticketStatusDialogContext.js';
import { TicketStatusForm } from './TicketStatusForm.jsx';

const EMPTY_TICKET = { ticketNumber: '', accessCode: '' };

/*
 * Tautan di email konfirmasi: /?tiket=IBB-2026-0001#cek-status. Hanya nomor tiket yang boleh ikut
 * di URL; kode akses selalu diketik pelanggan agar tautan yang tersebar tidak membuka status.
 */
const TICKET_STATUS_HASH = '#cek-status';
const TICKET_PARAM = 'tiket';
const TICKET_PATTERN = /^[A-Z0-9-]{4,40}$/;

function readTicketLink() {
  if (window.location.hash !== TICKET_STATUS_HASH) return null;
  const raw = new URLSearchParams(window.location.search).get(TICKET_PARAM) || '';
  const ticketNumber = TICKET_PATTERN.test(raw.toUpperCase()) ? raw.toUpperCase() : '';
  return { ticketNumber, accessCode: '' };
}

function clearTicketLink() {
  const url = new URL(window.location.href);
  url.searchParams.delete(TICKET_PARAM);
  url.hash = '';
  window.history.replaceState(window.history.state, '', url.pathname + url.search);
}

/**
 * Menyediakan satu dialog Cek Status Tiket yang bisa dibuka dari mana saja (header, hero, formulir).
 * `openTicketStatus({ ticketNumber, accessCode })` mengisi formulir lebih dulu, mis. setelah inquiry terkirim.
 * Dialog juga terbuka dari tautan `#cek-status` (lihat TICKET_STATUS_HASH).
 */
export function TicketStatusDialogProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialTicket, setInitialTicket] = useState(EMPTY_TICKET);

  const openTicketStatus = useCallback((ticket = EMPTY_TICKET) => {
    setInitialTicket(ticket);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    function openFromLink() {
      const ticket = readTicketLink();
      if (!ticket) return;
      clearTicketLink();
      openTicketStatus(ticket);
    }
    openFromLink();
    window.addEventListener('hashchange', openFromLink);
    return () => window.removeEventListener('hashchange', openFromLink);
  }, [openTicketStatus]);

  const contextValue = useMemo(() => ({ openTicketStatus }), [openTicketStatus]);

  return (
    <TicketStatusDialogContext.Provider value={contextValue}>
      {children}
      <Dialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Cek Status Tiket"
        description="Masukkan nomor tiket dan kode akses dari email konfirmasi."
      >
        <TicketStatusForm
          initialTicketNumber={initialTicket.ticketNumber}
          initialAccessCode={initialTicket.accessCode}
        />
      </Dialog>
    </TicketStatusDialogContext.Provider>
  );
}
