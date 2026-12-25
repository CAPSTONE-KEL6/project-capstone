import { heroContent } from './companyProfile.js';
import { products } from './productCatalog.js';
import { services } from './serviceCatalog.js';
import { pagePaths, SOFTWARE_SECTION_ID } from './siteNavigation.js';

/*
 * Susunan isi khusus beranda. Fakta tetap berasal dari file konten lain; di sini hanya judul section
 * dan potongan yang dipakai beranda. Isi layar tiket adalah contoh dan ditandai "Contoh".
 */

const serviceById = Object.fromEntries(services.map((service) => [service.id, service]));

/* Empat bidang kerja di hero. `tone` memilih warna ubin di HeroFields.module.css. */
export const heroFields = [
  {
    id: 'software',
    label: 'Software',
    tone: 'blue',
    image: serviceById['pengembangan-perangkat-lunak'].image,
    to: `${pagePaths.services}#pengembangan-perangkat-lunak`,
  },
  {
    id: 'infrastruktur',
    label: 'Infrastruktur',
    tone: 'green',
    image: serviceById['it-infrastructure'].image,
    to: `${pagePaths.services}#it-infrastructure`,
  },
  {
    id: 'iot',
    label: 'IoT',
    tone: 'navy',
    image: serviceById['solusi-iot'].image,
    to: `${pagePaths.services}#solusi-iot`,
  },
  {
    id: 'kartu-chip',
    label: 'Kartu & Chip',
    tone: 'lime',
    image: heroContent.showcase.primary,
    to: `${pagePaths.products}#${products[0].id}`,
  },
];

/* Kalimat kebutuhan ada di `need` pada serviceCatalog.js. */
export const needsAndSolutions = {
  title: 'Kebutuhan Anda, solusi kami',
  lead: 'Pilih yang paling mirip dengan keadaan di organisasi Anda.',
};

export const portfolioSummary = {
  title: 'Software yang sudah kami kerjakan',
  lead: 'Untuk BUMN, perusahaan swasta, dan koperasi.',
  linkLabel: 'Lihat semua portofolio',
};

export const offeringsHeading = {
  title: 'Software, tenaga TI, dan produk siap pengadaan',
  lead: 'Selain mengerjakan proyek, kami menyediakan aplikasi, tenaga TI, serta kartu dan chip.',
  softwareTo: `${pagePaths.products}#${SOFTWARE_SECTION_ID}`,
};

export const offerings = {
  cards: {
    title: 'Kartu prabayar',
    description: 'TapCash dari BNI dan Mandiri e-Money untuk kebutuhan distribusi dan pengadaan.',
    linkLabel: 'Lihat kartu',
  },
  chip: {
    title: 'Chip kartu',
    description: 'Komponen untuk institusi yang mengembangkan sistem pembayaran digital mandiri.',
    linkLabel: 'Lihat chip',
  },
  staffing: {
    title: 'Outsourcing tenaga TI',
    description: 'Sebutkan keahlian yang dibutuhkan, kami menyiapkan orangnya.',
    linkLabel: 'Lihat outsourcing',
  },
};

export const ticketTracking = {
  title: 'Pantau permintaan Anda kapan saja',
  sampleTicketNumber: 'IBB-2612-0001',
  sampleStageIndex: 2,
  sampleCategory: 'Pengembangan Perangkat Lunak',
  benefits: [
    {
      id: 'nomor',
      title: 'Nomor tiket dan kode akses',
      description: 'Tampil setelah formulir terkirim dan dikirim juga ke email Anda.',
    },
    {
      id: 'tahap',
      title: 'Lima tahap yang jelas',
      description: 'Dari permintaan baru sampai selesai, beserta jadwal konsultasinya.',
    },
    {
      id: 'pesan',
      title: 'Pesan dari tim kami',
      description: 'Kabar terbaru tampil di halaman status yang sama.',
    },
  ],
};
