import { company, contact } from './companyProfile.js';

/*
 * Kebijakan privasi. Isinya mengikuti cara kerja sistem (formulir, backend/lib.js) dan masa simpan
 * 1 tahun setelah permintaan selesai (keputusan 2026-12-25). Ubah halaman ini bila perilaku sistem
 * berubah. Perlu ditinjau perusahaan sebelum situs diluncurkan (proposal subbab 3.1.2).
 */
export const privacyPolicy = {
  title: 'Kebijakan Privasi',
  lead: `Penjelasan tentang data yang Anda kirim lewat formulir di situs ${company.name}, sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.`,
  sections: [
    {
      id: 'data-yang-dikumpulkan',
      title: 'Data yang kami kumpulkan',
      items: [
        'Nama lengkap, email, dan nomor telepon bila Anda mengisinya.',
        'Nama dan jenis instansi.',
        'Rincian kebutuhan: kategori, target waktu, keterangan, serta anggaran, jumlah, dan jadwal konsultasi bila Anda mengisinya.',
        'Dokumen yang Anda lampirkan.',
      ],
    },
    {
      id: 'tujuan',
      title: 'Tujuan penggunaan',
      paragraphs: [
        'Data dipakai untuk menilai dan menindaklanjuti kebutuhan Anda, menghubungi Anda, menyusun penawaran, dan menampilkan status permintaan.',
      ],
    },
    {
      id: 'akses',
      title: 'Siapa yang dapat mengakses',
      paragraphs: [
        'Data hanya dapat dibuka staf yang berwenang sesuai perannya. Status permintaan hanya dapat dilihat dengan nomor tiket dan kode akses, jadi jangan bagikan kode tersebut.',
        'Kami memakai penyedia layanan basis data dan email untuk menyimpan data dan mengirim pesan.',
      ],
    },
    {
      id: 'masa-simpan',
      title: 'Masa simpan',
      paragraphs: [
        'Data disimpan selama permintaan diproses dan sampai 1 tahun setelah permintaan selesai, baik berlanjut menjadi kerja sama maupun tidak. Setelah itu data pribadi dianonimkan dan lampiran dihapus.',
      ],
    },
    {
      id: 'hak-anda',
      title: 'Hak Anda',
      paragraphs: [
        'Anda dapat meminta salinan, perbaikan, atau penghapusan data, serta menarik persetujuan. Kirim permintaan lewat email dan sertakan nomor tiket Anda.',
      ],
      contactEmail: contact.email,
    },
  ],
};
