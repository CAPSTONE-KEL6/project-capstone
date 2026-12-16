/*
 * Alur penanganan kebutuhan setelah formulir dikirim, sesuai aturan CRM di backend:
 * nomor tiket dan kode akses dikirim lewat email, PIC menghubungi sesuai SLA prioritas
 * (paling lambat 1x24 jam kerja), lalu konsultasi dan penawaran.
 */
export const inquiryProcess = {
  title: 'Setelah Anda mengirim kebutuhan',
  lead: 'Setiap permintaan tercatat dan punya penanggung jawab, jadi Anda selalu tahu posisinya.',
  steps: [
    {
      id: 'kirim',
      title: 'Kirim formulir',
      description: 'Ceritakan kebutuhan, jadwal, dan perkiraan anggaran Anda.',
    },
    {
      id: 'tiket',
      title: 'Terima nomor tiket',
      description: 'Nomor tiket dan kode akses dikirim ke email untuk memantau status.',
    },
    {
      id: 'dihubungi',
      title: 'Dihubungi tim kami',
      description: 'PIC yang ditunjuk menghubungi Anda paling lambat 1x24 jam kerja.',
    },
    {
      id: 'penawaran',
      title: 'Konsultasi dan penawaran',
      description: 'Kami pelajari kebutuhan Anda lalu menyusun penawaran yang sesuai.',
    },
  ],
};
