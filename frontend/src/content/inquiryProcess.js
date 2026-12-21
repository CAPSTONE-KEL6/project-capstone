/*
 * Apa yang terjadi setelah formulir dikirim. Hanya fakta sistem (backend/lib.js dan server.js) dan
 * teks asli situs lama: nomor tiket berformat IBB-YYMM-NNNN dan kode akses dikirim lewat email,
 * tim menghubungi paling lama 1x24 jam kerja, konsultasi sesuai jadwal, lalu penawaran.
 */
export const inquiryProcess = {
  title: 'Setelah Anda mengirim kebutuhan',
  steps: [
    {
      id: 'nomor-tiket',
      title: 'Terima nomor tiket',
      ticketExample: 'IBB-2612-0001',
    },
    {
      id: 'dihubungi',
      title: 'Dihubungi tim kami',
    },
    {
      id: 'konsultasi',
      title: 'Konsultasi sesuai jadwal',
    },
    {
      id: 'penawaran',
      title: 'Penawaran',
    },
  ],
};
