import { useContext } from 'react';
import { TicketStatusDialogContext } from './ticketStatusDialogContext.js';

export function useTicketStatusDialog() {
  const context = useContext(TicketStatusDialogContext);
  if (!context) {
    throw new Error('useTicketStatusDialog harus dipakai di dalam TicketStatusDialogProvider.');
  }
  return context;
}
