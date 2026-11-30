/*
 * Enam layanan TI. Judul dan deskripsi diambil apa adanya dari situs lama (backend/public/index.html);
 * hanya ditambah titik dua atau koma di tempat yang di situs lama tidak bertanda baca.
 * `summary` adalah potongan awal deskripsi untuk kartu ringkas di beranda.
 * `inquiryCategory` adalah nilai kategori di docs/API.md untuk mengisi otomatis formulir inquiry.
 * Foto adalah foto stok sementara (docs/design-references/photo-credits.md).
 */

export const servicesPageContent = {
  label: 'Layanan Kami',
  title: 'Solusi IT End-to-End',
  lead: 'Kami membantu organisasi memenuhi kebutuhan teknologi melalui layanan pengembangan sistem, penyediaan perangkat, infrastruktur, dan tenaga profesional.',
  image: {
    src: '/images/services/server-room-cabinets.webp',
    width: 1600,
    height: 900,
    alt: 'Ruang server dengan deretan rak dan kabel jaringan',
  },
};

export const services = [
  {
    id: 'pengembangan-perangkat-lunak',
    title: 'Pengembangan Perangkat Lunak',
    summary: 'Aplikasi bisnis, sistem informasi manajemen, dan platform digital.',
    description:
      'Pembangunan aplikasi bisnis, sistem informasi manajemen, dan platform digital yang disesuaikan dengan proses kerja klien dari rancangan hingga go-live.',
    inquiryCategory: 'Pengembangan Perangkat Lunak',
    image: {
      src: '/images/services/software-code-laptop.webp',
      width: 1600,
      height: 1067,
      alt: 'Layar laptop menampilkan kode program',
    },
  },
  {
    id: 'pengadaan-hardware-software',
    title: 'Pengadaan Hardware & Software',
    summary: 'Perangkat keras dan perangkat lunak berlisensi untuk operasional organisasi.',
    description:
      'Penyediaan perangkat keras dan perangkat lunak berlisensi: workstation, server, dan aplikasi bisnis untuk kebutuhan operasional organisasi.',
    inquiryCategory: 'Pengadaan Hardware & Software',
    image: {
      src: '/images/services/workstation-desk.webp',
      width: 1600,
      height: 1096,
      alt: 'Meja kerja dengan monitor, laptop, dan keyboard di ruangan redup',
    },
  },
  {
    id: 'it-infrastructure',
    title: 'IT Infrastructure',
    summary: 'Jaringan, server, dan data center untuk skala SME hingga enterprise.',
    description:
      'Perencanaan, instalasi, dan konfigurasi jaringan, server, dan data center end-to-end untuk skala SME hingga enterprise.',
    inquiryCategory: 'IT Infrastructure',
    image: {
      src: '/images/services/server-room-cabinets.webp',
      width: 1600,
      height: 900,
      alt: 'Ruang server dengan deretan rak dan kabel jaringan',
    },
  },
  {
    id: 'solusi-iot',
    title: 'Solusi IoT',
    summary: 'Monitoring, otomasi, dan pengumpulan data real-time.',
    description:
      'Implementasi sistem Internet of Things untuk monitoring, otomasi, dan pengumpulan data real-time di berbagai sektor industri.',
    inquiryCategory: 'Solusi IoT',
    image: {
      src: '/images/services/iot-circuit-board.webp',
      width: 1600,
      height: 1255,
      alt: 'Papan sirkuit mikrokomputer untuk perangkat IoT',
    },
  },
  {
    id: 'it-professional-staffing',
    title: 'IT Professional Staffing',
    summary: 'Developer, system analyst, dan network engineer terseleksi.',
    description:
      'Penyediaan tenaga IT profesional terseleksi: developer, system analyst, network engineer untuk kebutuhan proyek maupun operasional jangka panjang.',
    inquiryCategory: 'IT Professional Staffing',
    image: {
      src: '/images/services/it-team-laptops.webp',
      width: 1600,
      height: 1067,
      alt: 'Tim bekerja bersama dengan laptop di satu meja',
    },
  },
  {
    id: 'networking-security',
    title: 'Networking & Security',
    summary: 'Infrastruktur jaringan beserta sistem keamanannya.',
    description:
      'Perancangan dan implementasi infrastruktur jaringan beserta sistem keamanan untuk melindungi aset dan data digital perusahaan.',
    inquiryCategory: 'Networking & Security',
    image: {
      src: '/images/services/network-patch-panel.webp',
      width: 1600,
      height: 1067,
      alt: 'Kabel jaringan UTP biru',
    },
  },
];
