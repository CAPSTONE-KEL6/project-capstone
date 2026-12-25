/*
 * Validasi sisi klien untuk POST /api/inquiries. Aturannya mengikuti server (backend/server.js) dan
 * docs/API.md agar pengunjung tahu kesalahannya sebelum mengirim; server tetap memvalidasi ulang.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[\d\s().-]+$/;
const BYTES_PER_MEGABYTE = 1024 * 1024;

export const INQUIRY_LIMITS = {
  nameMaxLength: 100,
  emailMaxLength: 120,
  phoneMaxLength: 25,
  phoneMinDigits: 8,
  phoneMaxDigits: 15,
  institutionMaxLength: 150,
  descriptionMaxLength: 3000,
  attachmentMaxMegabytes: 5,
  volumeMax: 1000000000,
};

export const ATTACHMENT_EXTENSIONS = ['pdf', 'docx'];
export const ATTACHMENT_ACCEPT = ATTACHMENT_EXTENSIONS.map((extension) => `.${extension}`).join(',');

export function validateAttachment(file) {
  if (!file) {
    return undefined;
  }
  const extension = file.name.split('.').pop().toLowerCase();
  if (!ATTACHMENT_EXTENSIONS.includes(extension)) {
    return 'Berkas harus berformat PDF atau DOCX.';
  }
  if (file.size > INQUIRY_LIMITS.attachmentMaxMegabytes * BYTES_PER_MEGABYTE) {
    return `Ukuran berkas maksimal ${INQUIRY_LIMITS.attachmentMaxMegabytes} MB.`;
  }
  return undefined;
}

function validateEmail(email) {
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    return 'Isi email Anda.';
  }
  if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > INQUIRY_LIMITS.emailMaxLength) {
    return 'Format email belum benar, contoh: nama@instansi.co.id.';
  }
  return undefined;
}

function validatePhone(phone) {
  const trimmedPhone = phone.trim();
  if (!trimmedPhone) {
    return undefined;
  }
  const digitCount = trimmedPhone.replace(/\D/g, '').length;
  if (
    !PHONE_PATTERN.test(trimmedPhone) ||
    digitCount < INQUIRY_LIMITS.phoneMinDigits ||
    digitCount > INQUIRY_LIMITS.phoneMaxDigits
  ) {
    return 'Nomor telepon belum benar, contoh: 0812 3456 7890.';
  }
  return undefined;
}

function validateVolume(volume) {
  const trimmed = volume.trim();
  if (!trimmed) {
    return undefined;
  }
  if (!/^\d+$/.test(trimmed) || Number(trimmed) > INQUIRY_LIMITS.volumeMax) {
    return 'Jumlah kebutuhan harus berupa bilangan bulat nonnegatif (maksimal 1.000.000.000).';
  }
  return undefined;
}

/** Mengembalikan objek { namaField: pesan } berisi field yang belum valid saja. */
export function validateInquiryForm(values, attachment) {
  const errors = {
    nama: values.nama.trim() ? undefined : 'Isi nama lengkap Anda.',
    email: validateEmail(values.email),
    telepon: validatePhone(values.telepon),
    instansi: values.instansi.trim() ? undefined : 'Isi nama instansi Anda.',
    jenis: values.jenis ? undefined : 'Pilih jenis instansi.',
    kategori: values.kategori ? undefined : 'Pilih kategori kebutuhan.',
    target: values.target ? undefined : 'Pilih target waktu mulai.',
    volume: validateVolume(values.volume),
    keterangan: values.keterangan.trim() ? undefined : 'Jelaskan kebutuhan Anda.',
    lampiran: validateAttachment(attachment),
    captcha: values.captcha?.trim() ? undefined : 'Masukkan kode keamanan yang ditampilkan.',
    persetujuan: values.persetujuan
      ? undefined
      : 'Centang persetujuan agar kami boleh memakai data ini untuk menindaklanjuti kebutuhan Anda.',
  };

  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}
