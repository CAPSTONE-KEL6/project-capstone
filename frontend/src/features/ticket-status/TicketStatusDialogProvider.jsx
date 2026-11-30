import { useCallback, useMemo, useState } from 'react';
import { Dialog } from '../../design-system/index.js';
import { TicketStatusDialogContext } from './ticketStatusDialogContext.js';
import { TicketStatusForm } from './TicketStatusForm.jsx';

const EMPTY_TICKET = { ticketNumber: '', accessCode: '' };

/**
 * Menyediakan satu dialog Cek Status Tiket yang bisa dibuka dari mana saja (header, hero, formulir).
 * `openTicketStatus({ ticketNumber, accessCode })` mengisi formulir lebih dulu, mis. setelah inquiry terkirim.
 */
export function TicketStatusDialogProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialTicket, setInitialTicket] = useState(EMPTY_TICKET);

  const openTicketStatus = useCallback((ticket = EMPTY_TICKET) => {
    setInitialTicket(ticket);
    setIsOpen(true);
  }, []);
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
