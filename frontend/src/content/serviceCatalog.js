/*
 * Enam layanan TI. Judul dari situs lama (backend/public/index.html); deskripsi disusun dari deskripsi
 * situs lama dan indobuanaberkah.com, disetujui pemilik 2026-12-25.
 * `summary` adalah potongan awal deskripsi untuk kartu ringkas di beranda.
 * `inquiryCategory` adalah nilai kategori di docs/API.md; formulir bisa terisi otomatis lewat state navigasi
 * dengan nama yang sama, tetapi halaman Layanan sengaja tanpa tombol ke formulir.
 * `need` (kalimat kebutuhan di beranda) disusun dari deskripsi layanan; perlu dicek perusahaan.
 * `tone` adalah warna tetap layanan di Beranda dan halaman Layanan (features/services/serviceTones.js).
 * Foto adalah foto stok sementara (docs/design-references/photo-credits.md).
 */

export const servicesPageContent = {
  label: 'Layanan Kami',
  title: 'Solusi IT End-to-End',
  lead: 'Kami membantu organisasi memenuhi kebutuhan teknologi melalui layanan pengembangan sistem, penyediaan perangkat, infrastruktur, dan tenaga profesional.',
  images: [
    {
      src: '/images/services/network-patch-panel.webp',
      width: 1600,
      height: 1067,
      alt: 'Kabel jaringan UTP biru',
    },
    {
      src: '/images/services/it-team-laptops.webp',
      width: 1600,
      height: 1067,
      alt: 'Tim bekerja bersama dengan laptop di satu meja',
    },
  ],
};

/*
 * Penjelasan outsourcing tenaga TI (wawancara direksi, disampaikan 2026-12-25). Contoh profil orang dan
 * klaim mutu belum ditampilkan sampai perusahaan mengirim data dan buktinya.
 */
export const staffingDetail = {
  title: 'Cara kerja outsourcing tenaga TI',
  lead: 'Anda menyebutkan keahlian yang dibutuhkan, kami menyiapkan orangnya untuk bekerja di proyek atau operasional Anda.',
  groups: [
    { id: 'peran', title: 'Peran', items: ['Developer', 'System analyst', 'Network engineer'] },
    { id: 'tingkat', title: 'Tingkat pengalaman', items: ['Dari junior sampai senior'] },
    {
      id: 'kerja-sama',
      title: 'Bentuk kerja sama',
      items: ['Kontrak per proyek', 'Dukungan operasional jangka panjang'],
    },
    {
      id: 'informasi',
      title: 'Yang perlu Anda siapkan',
      items: ['Peran dan jumlah orang', 'Keahlian khusus', 'Lokasi dan lama penugasan'],
    },
  ],
};

export const services = [
  {
    id: 'pengembangan-perangkat-lunak',
    title: 'Pengembangan Perangkat Lunak',
    need: 'Proses kerja masih manual dan datanya tersebar',
    tone: 'blue',
    summary: 'Aplikasi bisnis, sistem informasi manajemen, dan platform digital.',
    description:
      'Pembangunan aplikasi bisnis, sistem informasi manajemen, dan platform digital yang disesuaikan dengan proses kerja Anda, dari rancangan hingga go-live.',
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
    need: 'Perangkat dan lisensi kantor perlu diadakan',
    tone: 'mint',
    summary: 'Perangkat keras dan perangkat lunak berlisensi untuk operasional organisasi.',
    description:
      'Penyediaan perangkat keras dan perangkat lunak berlisensi untuk operasional organisasi, seperti workstation karyawan, server, dan aplikasi bisnis.',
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
    need: 'Jaringan, server, atau data center perlu dibangun',
    tone: 'lime',
    summary: 'Jaringan, server, dan data center untuk skala SME hingga enterprise.',
    description:
      'Perencanaan, instalasi, dan konfigurasi jaringan kantor, server dan rak, sampai data center beserta mechanical electrical, untuk skala SME hingga enterprise.',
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
    need: 'Kondisi di lapangan perlu dipantau secara real-time',
    tone: 'mantis',
    summary: 'Monitoring, otomasi, dan pengumpulan data real-time.',
    description:
      'Implementasi sistem Internet of Things untuk memantau kondisi lapangan, mengotomasi proses, dan mengumpulkan data real-time di berbagai sektor industri.',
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
    need: 'Proyek berjalan, tetapi tenaga TI kurang',
    tone: 'navy',
    summary: 'Developer, system analyst, dan network engineer terseleksi.',
    description:
      'Penyediaan tenaga IT profesional terseleksi, seperti developer, system analyst, dan network engineer, untuk kebutuhan proyek maupun operasional jangka panjang.',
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
    need: 'Jaringan dan data perusahaan perlu diamankan',
    tone: 'green',
    summary: 'Infrastruktur jaringan beserta sistem keamanannya.',
    description:
      'Perancangan dan implementasi jaringan beserta perangkat keamanannya untuk melindungi aset dan data digital perusahaan.',
    inquiryCategory: 'Networking & Security',
    image: {
      src: '/images/services/network-patch-panel.webp',
      width: 1600,
      height: 1067,
      alt: 'Kabel jaringan UTP biru',
    },
  },
];
