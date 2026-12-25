/*
 * Pilihan statis formulir inquiry. Daftar kategori layanan diambil dari GET /api/options.
 */

export function toOptions(values) {
  return values.map((value) => ({ value, label: value }));
}

export const institutionTypeOptions = toOptions(['BUMN', 'BUMD', 'Swasta']);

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
