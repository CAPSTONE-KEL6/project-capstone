/*
 * Cara memesan. Hanya fakta sistem (backend/lib.js dan server.js) dan teks asli situs lama: formulir tanpa
 * akun, lampiran PDF/DOCX, nomor tiket dan kode akses, balasan paling lama 2 hari kerja, diskusi awal
 * gratis, lalu konsultasi dan penawaran.
 */
export const inquiryProcess = {
  title: 'Memesan cukup lewat satu formulir',
  lead: 'Anda tidak perlu tahu spesifikasi teknisnya. Ceritakan kebutuhannya, tim kami yang menindaklanjuti.',
  steps: [
    {
      id: 'isi-formulir',
      title: 'Isi formulir',
      description: 'Tulis kebutuhan Anda. KAK atau TOR bisa dilampirkan dalam PDF atau DOCX.',
    },
    {
      id: 'nomor-tiket',
      title: 'Terima nomor tiket',
      description: 'Nomor tiket dan kode akses langsung tampil dan dikirim ke email Anda.',
    },
    {
      id: 'dihubungi',
      title: 'Dihubungi tim kami',
      description: 'Balasan lewat email paling lama 2 hari kerja.',
    },
    {
      id: 'penawaran',
      title: 'Konsultasi dan penawaran',
      description: 'Kita bahas kebutuhannya, lalu Anda menerima penawaran.',
    },
  ],
  assurances: ['Tanpa membuat akun', 'Diskusi awal gratis', 'Status bisa dipantau kapan saja'],
  /* Versi singkat untuk panel ajakan di halaman dalam. */
  summary: ['Isi formulir tanpa akun', 'Terima nomor tiket', 'Dihubungi paling lama 2 hari kerja'],
};
