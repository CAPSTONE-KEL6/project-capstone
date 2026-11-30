/*
 * Produk uang elektronik dan komponen. Teks diambil apa adanya dari situs lama (backend/public/index.html);
 * hanya ditambah koma di tempat yang di situs lama tidak bertanda baca.
 * `summary` adalah potongan deskripsi untuk beranda.
 * `inquiryCategory` mengisi otomatis kategori di formulir saat pengunjung menekan "Diskusikan kebutuhan".
 */

const CARD_AND_CHIP_CATEGORY = 'Kartu dan Chip Uang Elektronik';

export const productsPageContent = {
  label: 'Produk',
  title: 'Produk untuk kebutuhan transaksi dan teknologi',
  lead: 'Pilihan produk uang elektronik dan komponen pendukung untuk kebutuhan distribusi, operasional, serta pengadaan organisasi. Ketersediaan dan spesifikasi dapat dikonsultasikan sesuai kebutuhan.',
  image: {
    src: '/images/products/tapcash-card.jpg',
    width: 1920,
    height: 1080,
    alt: 'Kartu TapCash BNI',
  },
};

export const products = [
  {
    id: 'tapcash',
    category: 'Kartu uang elektronik',
    name: 'TapCash',
    summary: 'Kartu uang elektronik resmi BNI untuk pembayaran transportasi, ritel, dan layanan publik.',
    description:
      'Kartu uang elektronik resmi BNI untuk pembayaran transportasi, ritel, dan layanan publik. Tersedia untuk pengadaan korporasi dalam jumlah besar.',
    uses: ['Transportasi', 'Ritel', 'Layanan publik'],
    inquiryCategory: CARD_AND_CHIP_CATEGORY,
    image: { src: '/images/products/tapcash-card.jpg', width: 1920, height: 1080, alt: 'Kartu TapCash BNI' },
  },
  {
    id: 'mandiri-emoney',
    category: 'Uang elektronik berbasis chip',
    name: 'Mandiri e-Money',
    summary: 'Produk uang elektronik berbasis chip dari Bank Mandiri.',
    description:
      'Produk uang elektronik berbasis chip dari Bank Mandiri. Kami menyediakan stok untuk kebutuhan distribusi dan pengadaan bisnis.',
    uses: ['Distribusi', 'Pengadaan bisnis'],
    inquiryCategory: CARD_AND_CHIP_CATEGORY,
    image: { src: '/images/products/mandiri-emoney-card.jpg', width: 678, height: 452, alt: 'Kartu Mandiri e-Money' },
  },
  {
    id: 'chip-kartu-uang-elektronik',
    category: 'Komponen',
    name: 'Chip Kartu Uang Elektronik',
    summary: 'Komponen chip untuk kartu uang elektronik.',
    description:
      'Komponen chip untuk kartu uang elektronik, cocok bagi institusi yang mengembangkan sistem pembayaran digital mandiri.',
    uses: ['Institusi', 'Sistem pembayaran mandiri'],
    inquiryCategory: CARD_AND_CHIP_CATEGORY,
    image: { src: '/images/products/emoney-chip.jpg', width: 707, height: 544, alt: 'Chip kartu uang elektronik' },
  },
];

/* Alur kebutuhan produk dari situs lama: tiga langkah sesuai proses nyata, bukan template. */
export const procurementSteps = [
  {
    id: 'sampaikan',
    title: 'Sampaikan kebutuhan',
    description: 'Jenis produk, jumlah, dan jadwal kebutuhan Anda.',
  },
  {
    id: 'penawaran',
    title: 'Konsultasi dan penawaran',
    description: 'Tim kami menindaklanjuti dan menyusun penawaran.',
  },
  {
    id: 'tindak-lanjut',
    title: 'Tindak lanjut kebutuhan',
    description: 'Konsultasi dan penanganan kebutuhan sesuai kesepakatan bersama.',
  },
];
