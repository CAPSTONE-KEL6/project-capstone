import { procurementSteps } from './productCatalog.js';

/*
 * Tanya-jawab beranda. Hanya pertanyaan yang jawabannya fakta sistem atau teks asli situs lama:
 * cek status (nomor tiket + kode akses), waktu respons 1x24 jam kerja, format lampiran, alur
 * pengadaan produk, dan biaya diskusi awal. Tidak ada pertanyaan template (antislop R-28).
 */
export const frequentQuestions = [
  {
    id: 'cek-status',
    question: 'Bagaimana cara memantau status permintaan saya?',
    answer:
      'Setelah formulir terkirim, Anda menerima nomor tiket dan kode akses (juga kami kirim ke email Anda). Masukkan keduanya di menu Cek Status Tiket untuk melihat tahapan permintaan.',
  },
  {
    id: 'waktu-respons',
    question: 'Kapan tim IBB menghubungi saya?',
    answer: 'Tim kami akan menghubungi Anda melalui email paling lama 1×24 jam kerja.',
  },
  {
    id: 'lampiran',
    question: 'Dokumen apa yang bisa saya lampirkan?',
    answer:
      'PDF, DOC, DOCX, XLS, atau XLSX; maksimal 5 MB. Jangan unggah dokumen yang bersifat rahasia.',
  },
  {
    id: 'alur-produk',
    question: 'Bagaimana alur pengadaan produk?',
    answer: procurementSteps.map((step, index) => `${index + 1}. ${step.title}: ${step.description}`).join(' '),
  },
  {
    id: 'biaya-diskusi',
    question: 'Apakah diskusi awal dikenai biaya?',
    answer: 'Tidak ada biaya untuk diskusi awal.',
  },
];
