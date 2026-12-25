/*
 * POST /api/inquiries (docs/API.md bagian A), multipart/form-data. Mengembalikan { no, kode }.
 * Server membalas 400/429 dengan { error } yang boleh ditampilkan langsung ke pengguna.
 */
const UNREACHABLE_MESSAGE =
  'Formulir belum terkirim karena server kami sedang tidak dapat dihubungi. Data Anda masih ada di formulir; coba kirim lagi beberapa saat lagi, atau hubungi kami lewat email atau telepon.';

export class InquirySubmitError extends Error {}

export async function submitInquiry(values, attachment, captcha) {
  const formData = new FormData();
  const { captcha: captchaJawaban, ...fields } = values;
  Object.entries(fields).forEach(([field, value]) => {
    formData.append(field, typeof value === 'boolean' ? String(value) : value.trim());
  });
  formData.append('captcha_id', captcha.id);
  formData.append('captcha_jawaban', captchaJawaban.trim());
  if (attachment) {
    formData.append('lampiran', attachment);
  }

  let response;
  try {
    response = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'X-Requested-With': 'fetch', Accept: 'application/json' },
      credentials: 'include',
      body: formData,
    });
  } catch {
    throw new InquirySubmitError(UNREACHABLE_MESSAGE);
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new InquirySubmitError(body?.error ?? UNREACHABLE_MESSAGE);
  }
  if (!body?.no || !body?.kode) {
    throw new InquirySubmitError(UNREACHABLE_MESSAGE);
  }

  return { ticketNumber: body.no, accessCode: body.kode };
}
