/*
 * Profil perusahaan. Teks diambil apa adanya dari situs lama (backend/public/index.html), keputusan
 * pemilik 2026-11-30; hanya em dash yang diganti koma. Beranda boleh memakai potongannya, halaman
 * detail memakai teks lengkap.
 * Foto di images/hero dan images/about adalah foto stok sementara
 * (kredit di docs/design-references/photo-credits.md) sampai ada foto asli perusahaan.
 */

export const company = {
  name: 'PT Indo Buana Berkah',
  shortName: 'IBB',
  foundedYear: 2020,
  city: 'Jakarta',
  footerDescription:
    'Penyedia solusi teknologi informasi untuk BUMN, BUMD, dan perusahaan swasta. Berbasis di Jakarta sejak 2020.',
};

export const contact = {
  companyName: company.name,
  title: 'Mari bicarakan kebutuhan teknologi Anda.',
  lead: 'Ceritakan tantangan atau kebutuhan organisasi Anda. Tim IBB dapat membantu mengidentifikasi layanan yang relevan dan langkah tindak lanjutnya.',
  email: 'sales@indobuanaberkah.com',
  phoneLabel: '+62 812-8659-9919',
  phoneHref: '+6281286599919',
  addressLines: [
    'Permata Executive Office, Lantai 4',
    'Jl. Casablanca RT.004/005, Menteng Dalam',
    'Tebet, Jakarta Selatan 12870',
  ],
  officeHours: 'Senin – Jumat, 09.00 – 17.00 WIB',
  mapUrl:
    'https://www.google.com/maps/search/?api=1&query=Permata+Executive+Office+Jl.+Casablanca+Tebet+Jakarta+Selatan',
};

export const heroContent = {
  title: 'Solusi teknologi untuk kebutuhan bisnis yang terus berkembang.',
  highlight: 'terus berkembang.',
  lead: 'Dari pengembangan perangkat lunak hingga penyediaan perangkat teknologi, IBB membantu organisasi menemukan solusi yang sesuai dengan kebutuhan operasional dan tujuan bisnis.',
  tagline: 'Teknologi yang relevan. Solusi yang tepat guna.',
  focusAreas: ['Software', 'Infrastruktur IT', 'IoT', 'Produk teknologi'],
  showcase: {
    primary: { src: '/images/products/tapcash-card-cutout.webp', width: 1023, height: 880, alt: 'Dua kartu TapCash BNI, sisi depan dan belakang' },
    secondary: {
      src: '/images/products/mandiri-emoney-card-cutout.jpg',
      width: 400,
      height: 252,
      alt: 'Kartu Mandiri e-Money',
    },
    detail: {
      src: '/images/products/emoney-chip-detail.jpg',
      width: 320,
      height: 320,
      alt: 'Chip pada kartu uang elektronik',
    },
  },
  image: {
    src: '/images/hero/jakarta-night-aerial.webp',
    width: 1600,
    height: 1066,
    alt: 'Kawasan perkantoran Jakarta pada malam hari dilihat dari udara',
  },
};

export const about = {
  title: 'Partner Teknologi untuk Kebutuhan Organisasi',
  paragraphs: [
    'PT Indo Buana Berkah adalah perusahaan penyedia layanan teknologi informasi yang berdiri sejak 2020 di Jakarta. Kami hadir untuk membantu organisasi bertransformasi secara digital dengan solusi yang tepat sasaran dan terukur.',
    'Setiap proyek kami tangani secara menyeluruh dari analisis kebutuhan, perancangan arsitektur sistem, pengembangan, pengujian, hingga implementasi dan pemeliharaan dengan tim profesional yang berpengalaman di bidangnya.',
  ],
  /* Visi dan misi resmi dari indobuanaberkah.com (dibaca 2026-12-25). */
  vision:
    'Menjadi perusahaan yang profesional, tumbuh dan berkembang untuk menjadi perusahaan yang terpercaya di bidangnya.',
  missions: [
    'Memberikan pelayanan pekerjaan dengan hasil yang bernilai tambah.',
    'Menghasilkan keuntungan yang memadai untuk pertumbuhan perusahaan serta mitra kerja.',
    'Meningkatkan kualitas bagi pendiri, karyawan, dan pendukung perusahaan.',
  ],
  /* Fokus usaha: wawancara direksi, disampaikan 2026-12-25. */
  capabilities: {
    title: 'Kompetensi',
    lead: 'Tiga bidang yang menjadi fokus kami, dikerjakan tim yang disusun sesuai kebutuhan proyek.',
    focusAreas: [
      {
        id: 'software-development',
        title: 'Pengembangan software',
        description: 'Aplikasi bisnis dan sistem informasi, dari analisis kebutuhan sampai pemeliharaan.',
      },
      {
        id: 'pengadaan',
        title: 'Pengadaan software dan hardware',
        description: 'Perangkat dan lisensi untuk kebutuhan operasional organisasi.',
      },
      {
        id: 'iot',
        title: 'Aplikasi IoT',
        description: 'Sistem untuk monitoring, otomasi, dan pengumpulan data.',
      },
    ],
    /* Kegiatan usaha lain di indobuanaberkah.com yang belum menjadi layanan tersendiri. */
    otherActivities:
      'Kami juga menyediakan konsultan implementasi software, perangkat elektronik, perlengkapan kantor, dan digital marketing.',
  },
  collaboration: {
    title: 'Kolaborasi & keahlian',
    text: 'Solusi teknologi yang berangkat dari kebutuhan nyata.',
  },
  image: {
    src: '/images/about/jakarta-skyline-park.webp',
    width: 1600,
    height: 899,
    alt: 'Gedung perkantoran Jakarta di balik taman kota',
  },
};

export const closingCallToAction = {
  title: 'Siap Memulai Proyek Teknologi Anda?',
  lead: 'Ceritakan kebutuhan Anda kepada kami, tidak ada biaya untuk diskusi awal.',
};

/*
 * Daftar mitra lengkap dari situs lama (public/index.html, bagian "Dipercaya Oleh"), diminta pemilik
 * tampil semua tanpa keterangan jenis pekerjaan (2026-12-25). Nama Cardsindo dan Maha Properti (M-Pro)
 * mengikuti koreksi pemilik. Logo hanya dari situs resmi perusahaan itu sendiri
 * (docs/design-references/photo-credits.md); mitra tanpa file logo tampil sebagai nama.
 * `showsName`: lambang tanpa tulisan, jadi namanya ikut ditampilkan.
 */
export const partners = [
  {
    name: 'Kementerian Sosial RI',
    logo: { src: '/images/partners/kemensos.svg', width: 134, height: 150, showsName: true },
  },
  { name: 'Pupuk Sriwidjaja', logo: { src: '/images/partners/pusri.png', width: 598, height: 141 } },
  { name: 'Pupuk Kujang', logo: { src: '/images/partners/pupuk-kujang.png', width: 360, height: 360 } },
  { name: 'Bayer Indonesia', logo: { src: '/images/partners/bayer.svg', width: 150, height: 150 } },
  {
    name: 'Asuransi Jasindo',
    logo: { src: '/images/partners/asuransi-jasindo.png', width: 605, height: 375 },
  },
  { name: 'HIPMI Banten', logo: { src: '/images/partners/hipmi.png', width: 277, height: 300 } },
  { name: 'Bina Tani Lestari' },
  { name: 'Koperasi Condong Garut Sejahtera' },
  {
    name: 'PT PNRI',
    logo: { src: '/images/partners/pnri.png', width: 66, height: 43 },
  },
  { name: 'PT Cardsindo Tiga Perkasa' },
  {
    name: 'PT Maha Properti Indonesia (M-Pro)',
    logo: { src: '/images/partners/maha-properti.png', width: 640, height: 117 },
  },
  {
    name: 'PT Pura Barutama',
    logo: { src: '/images/partners/pura-group.png', width: 666, height: 108 },
  },
];

/* Portofolio Bisnis di indobuanaberkah.com (dibaca 2026-12-25). Tahun dan hasil proyek belum tersedia. */
export const portfolio = {
  title: 'Portofolio',
  lead: 'Kerja sama yang pernah kami jalankan bersama kementerian, BUMN, perusahaan swasta, dan koperasi.',
  projects: [
    { client: 'PT Bayer Indonesia', work: 'Software aplikasi monitoring pestisida', isSoftware: true },
    { client: 'PT Pupuk Sriwidjaja Palembang (Pusri)', work: 'Software aplikasi pupuk', isSoftware: true },
    { client: 'PT Pupuk Kujang', work: 'Software aplikasi pupuk', isSoftware: true },
    { client: 'PT Bina Tani Lestari', work: 'Software aplikasi jual beli beras', isSoftware: true },
    { client: 'Koperasi Condong Garut Sejahtera', work: 'Software aplikasi pertanian', isSoftware: true },
    { client: 'Kementerian Sosial Republik Indonesia', work: 'Pengadaan barang' },
    { client: 'PT Asuransi Jasa Indonesia', work: 'Asuransi pertanian' },
    { client: 'Himpunan Pengusaha Muda Indonesia (HIPMI)', work: 'Pertanian di Banten' },
  ],
};
