/*
 * Produk uang elektronik dan komponen. Teks diambil apa adanya dari situs lama (backend/public/index.html);
 * hanya ditambah koma di tempat yang di situs lama tidak bertanda baca.
 * `summary` adalah potongan deskripsi untuk beranda.
 * `inquiryCategory` adalah kategori formulir untuk produk ini; halaman Produk sengaja tanpa tombol ke formulir.
 */

const CARD_AND_CHIP_CATEGORY = 'Kartu dan Chip Uang Elektronik';

export const productsPageContent = {
  label: 'Produk',
  title: 'Produk untuk kebutuhan transaksi dan teknologi',
  lead: 'Aplikasi siap pakai, kartu uang elektronik, dan chip untuk operasional serta pengadaan organisasi. Ketersediaan dan spesifikasi dapat dikonsultasikan.',
  images: [
    {
      src: '/images/services/software-code-laptop.webp',
      width: 1600,
      height: 1067,
      alt: 'Layar laptop menampilkan kode program',
    },
    { src: '/images/products/emoney-chip.jpg', width: 707, height: 544, alt: 'Chip pada kartu uang elektronik' },
  ],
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

/*
 * Katalog software dari wawancara direksi (disampaikan 2026-12-25). Dipisah dari `products` karena belum
 * ada gambar, nama resmi, dan rincian fitur; lengkapi di sini setelah perusahaan mengirimkannya.
 */
export const softwareCatalog = {
  title: 'Katalog software',
  lead: 'Aplikasi untuk kepatuhan, pembelajaran, dan integrasi sistem. Rincian fitur dapat dikonsultasikan dengan tim kami.',
  items: [
    {
      id: 'aplikasi-pdp',
      name: 'Aplikasi Pelindungan Data Pribadi (PDP)',
      description: 'Aplikasi untuk mendukung organisasi mengelola pelindungan data pribadi.',
      inquiryCategory: 'Pengembangan Perangkat Lunak',
    },
    {
      id: 'lms',
      name: 'Learning Management System (LMS)',
      description: 'Platform pembelajaran online yang biasa digunakan di perbankan nasional.',
      inquiryCategory: 'Pengembangan Perangkat Lunak',
    },
    {
      id: 'esb',
      name: 'Enterprise Service Bus (ESB)',
      description: 'Aplikasi untuk menghubungkan dan mengonfigurasi banyak sistem. IBB berperan sebagai reseller.',
      inquiryCategory: 'Pengadaan Hardware & Software',
    },
  ],
};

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

/* Alur khusus chip dari wawancara direksi: ada verifikasi perusahaan sebelum penawaran (SPH). */
export const chipProcurement = {
  lead: 'Pengadaan chip harus memenuhi standar yang berlaku, jadi kami memverifikasi perusahaan Anda sebelum mengirim penawaran.',
  steps: [
    {
      id: 'data-perusahaan',
      title: 'Kirim kebutuhan dan data perusahaan',
      description: 'Isi formulir dengan jumlah chip, tujuan penggunaan, dan data perusahaan Anda.',
    },
    {
      id: 'verifikasi',
      title: 'Verifikasi perusahaan dan izin',
      description: 'Tim kami memeriksa data dan dokumen perizinan yang diperlukan.',
    },
    {
      id: 'sph',
      title: 'Terima SPH lewat email',
      description: 'Surat Penawaran Harga dikirim ke email yang Anda cantumkan.',
    },
  ],
};

/* Pilihan alur di halaman Produk. */
export const procurementFlows = {
  title: 'Alur pengadaan kartu dan chip',
  lead: 'Pilih produknya untuk melihat tahap dan hal yang perlu disiapkan.',
  options: [
    {
      id: 'kartu',
      label: 'Kartu',
      title: 'Pengadaan kartu',
      summary: 'Kartu uang elektronik untuk pengadaan korporasi.',
      facts: [
        { label: 'Produk', value: 'TapCash, Mandiri e-Money' },
        { label: 'Respons', value: 'Paling lama 2 hari kerja' },
      ],
      steps: procurementSteps,
    },
    {
      id: 'chip',
      label: 'Chip',
      title: 'Pengadaan chip',
      summary: chipProcurement.lead,
      facts: [
        { label: 'Verifikasi', value: 'Data dan izin perusahaan' },
        { label: 'Penawaran', value: 'SPH lewat email' },
      ],
      steps: chipProcurement.steps,
    },
  ],
};
