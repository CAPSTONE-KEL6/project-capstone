/*
 * GET /api/status?no=&kode= (docs/API.md). Mengembalikan { no, kat, created, stage, jadwal, lampiran, pesan }.
 * Server membalas 404/429 dengan { error } yang boleh ditampilkan langsung ke pengguna.
 */
const UNREACHABLE_MESSAGE =
  'Layanan cek status sedang tidak dapat dihubungi. Coba lagi nanti atau hubungi tim sales kami.';

export class TicketStatusError extends Error {}

export async function fetchTicketStatus({ ticketNumber, accessCode }) {
  const query = new URLSearchParams({ no: ticketNumber.trim(), kode: accessCode.trim() });

  let response;
  try {
    response = await fetch(`/api/status?${query}`, { headers: { Accept: 'application/json' } });
  } catch {
    throw new TicketStatusError(UNREACHABLE_MESSAGE);
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new TicketStatusError(body?.error ?? UNREACHABLE_MESSAGE);
  }
  if (!body) {
    throw new TicketStatusError(UNREACHABLE_MESSAGE);
  }

  return body;
}
