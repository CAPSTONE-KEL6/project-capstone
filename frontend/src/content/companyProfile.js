/*
 * Profil perusahaan. Teks diambil apa adanya dari situs lama (backend/public/index.html), keputusan
 * pemilik 2026-11-30; hanya em dash yang diganti koma. Beranda boleh memakai potongannya, halaman
 * detail memakai teks lengkap.
 * Foto di images/hero dan images/about adalah foto stok sementara
 * (kredit di docs/design-references/photo-credits.md) sampai ada foto asli perusahaan.
 */

export const company = {
  name: 'PT Indo Buana Berkah',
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
  lead: 'Dari pengembangan perangkat lunak hingga penyediaan perangkat teknologi, IBB membantu organisasi menemukan solusi yang sesuai dengan kebutuhan operasional dan tujuan bisnis.',
  tagline: 'Teknologi yang relevan. Solusi yang tepat guna.',
  focusAreas: ['Software', 'Infrastruktur IT', 'IoT', 'Produk teknologi'],
  showcase: {
    primary: { src: '/images/products/tapcash-card.jpg', width: 1920, height: 1080, alt: 'Kartu TapCash BNI' },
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
  vision: 'Menjadi mitra transformasi digital terpercaya bagi organisasi pemerintah dan swasta di Indonesia.',
  mission: 'Menghadirkan solusi IT yang inovatif, andal, dan sesuai kebutuhan nyata klien kami.',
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
 * Mitra yang disebut pemilik perusahaan pada wawancara 5 Oktober 2026 (proposal Tabel 10).
 * Logo hanya milik perusahaan itu sendiri, dari situs resminya (sumber di
 * docs/design-references/photo-credits.md). Cardsindo tidak memakai logo karena header situs resminya
 * menampilkan merek Peruri Smart Card (perusahaan induk), jadi namanya tampil sebagai teks.
 * Logo M-Pro sementara memakai logo PT Maha Properti Indonesia Tbk atas arahan user (perlu konfirmasi).
 */
export const partners = [
  {
    name: 'PT PNRI',
    logo: { src: '/images/partners/pnri.png', width: 66, height: 43 },
  },
  { name: 'PT Cardsindo Tiga Perkasa' },
  {
    name: 'M-Pro',
    logo: { src: '/images/partners/maha-properti.png', width: 640, height: 117 },
  },
  {
    name: 'PT Pura Barutama',
    logo: { src: '/images/partners/pura-group.png', width: 666, height: 108 },
  },
];
