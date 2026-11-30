/*
 * Pilihan formulir inquiry, persis sama dengan enum di docs/API.md (server menolak nilai lain).
 * Ganti dengan GET /api/options bila endpoint itu sudah tersedia (API.md bagian B).
 */

function toOptions(values) {
  return values.map((value) => ({ value, label: value }));
}

export const institutionTypeOptions = toOptions(['BUMN', 'BUMD', 'Swasta']);

export const categoryOptions = toOptions([
  'Pengembangan Perangkat Lunak',
  'Pengadaan Hardware & Software',
  'IT Infrastructure',
  'Solusi IoT',
  'IT Professional Staffing',
  'Networking & Security',
  'Kartu dan Chip Uang Elektronik',
  'Produk Prabayar',
  'Lainnya',
]);

export const startTargetOptions = toOptions(['Dalam 1 bulan', '1 sampai 3 bulan', 'Lebih dari 3 bulan']);

/* Nilai kosong ("") berarti belum ditentukan; label pilihan kosong ada di formulir. */
export const budgetOptions = toOptions([
  'Di bawah Rp100 juta',
  'Rp100 juta sampai Rp500 juta',
  'Di atas Rp500 juta',
]);

export const consultationScheduleOptions = toOptions([
  'Kamis, 10.00 WIB',
  'Kamis, 14.00 WIB',
  'Jumat, 09.30 WIB',
]);
