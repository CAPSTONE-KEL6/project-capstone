import { createContext } from 'react';

/* Dipisah dari provider agar Fast Refresh tidak membuat dua instance context saat development. */
export const TicketStatusDialogContext = createContext(null);
