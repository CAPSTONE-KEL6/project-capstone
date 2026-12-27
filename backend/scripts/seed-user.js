'use strict';
// Menambah prospek contoh (semua tahapan dan status SLA), tersebar 90 hari terakhir. JANGAN dijalankan pada data asli.
// TIDAK membuat akun baru -- memakai akun staf yang SUDAH ADA (dari akun-demo.sql: owner@gmail.com,
// manajer@gmail.com, pic@gmail.com, pic2@gmail.com). Jalankan akun-demo.sql dulu kalau belum.

const L = require('../lib');
const { ST, ts } = L;
const { one, query, pool } = L.db;

(async () => {
  await L.db.migrate();

  // Pakai akun yang sudah ada di database
  const EMAIL_OWNER = 'owner@gmail.com';
  const EMAIL_MANAJER = 'manajer@gmail.com';
  const EMAIL_PIC1 = 'pic@gmail.com';
  const EMAIL_PIC2 = 'pic2@gmail.com';

  const cari = async (email) => one('select id, nama, email, peran from users where lower(email)=lower($1)', [email]);
  const [owner, manajer, pic1, pic2] = await Promise.all(
    [EMAIL_OWNER, EMAIL_MANAJER, EMAIL_PIC1, EMAIL_PIC2].map(cari)
  );
  const hilang = [
    [EMAIL_OWNER, owner], [EMAIL_MANAJER, manajer], [EMAIL_PIC1, pic1], [EMAIL_PIC2, pic2]
  ].filter(([, u]) => !u).map(([e]) => e);
  if (hilang.length) {
    throw new Error(`Akun belum ada: ${hilang.join(', ')}. Jalankan akun-demo.sql dulu di Supabase sebelum seed ini.`);
  }

  const picRina = pic1;   // "PIC 1" yang sudah kamu pakai
  const picDimas = pic2;  // "PIC 2" yang sudah kamu pakai
  const manager = manajer;

  console.log(`Memakai akun yang sudah ada: ${owner.email} (owner), ${manajer.email} (manajer), ${pic1.email} (pic1), ${pic2.email} (pic2).`);

  const H = 3600e3;
  const D = 24 * H;
  const now = Date.now();
  const day = (n, hour = 10) => now - n * D + hour * H;

  // Seluruh data prospek di bawah bersifat fiktif.
  const leads = [
    // TAHAP 0 — BARU (7 prospek)
    { nama:'Nadia Permata', email:'nadia.permata@arunika-digital.test', instansi:'PT Arunika Teknologi Rekaan', jenis:'Swasta', kat:'Pengembangan Perangkat Lunak', tgt:'Dalam 1 bulan', ang:'Di atas Rp500 juta', ket:'Permintaan awal pengembangan portal layanan mitra yang mencakup manajemen akun, pengajuan layanan, pelacakan status, dan dashboard administrator. Calon klien meminta gambaran tahapan implementasi serta estimasi kebutuhan integrasi.', jadwal:'Senin, 10.00 WIB', sumber:'Formulir web', at:day(0,-1), pic:picRina, stage:0, responded:false, note:'Inquiry baru diterima. Belum ada respons pertama; perlu pemeriksaan kebutuhan dan penentuan jadwal kontak awal.' },
    { nama:'Bagas Ramadhan', email:'bagas@cakrawala-niaga.test', instansi:'PT Cakrawala Niaga Mandiri', jenis:'Swasta', kat:'Pengadaan Hardware & Software', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Permintaan informasi pengadaan perangkat komputer kerja, perangkat jaringan lokal, dan lisensi aplikasi produktivitas untuk kantor cabang. Rincian jumlah perangkat masih menunggu konfirmasi internal.', jadwal:'', sumber:'Email', at:day(0,-5), pic:picDimas, stage:0, responded:false, note:'Belum ada respons pertama. Prioritas tindak lanjut ditentukan berdasarkan skor dan batas SLA sistem.' },
    { nama:'Rudi Hartono', email:'rudi.hartono@samudra-karya.test', instansi:'PT Samudra Karya Infrastruktur', jenis:'BUMN', kat:'Networking & Security', tgt:'1 sampai 3 bulan', ang:'Di atas Rp500 juta', ket:'Permintaan konsultasi evaluasi keamanan jaringan kantor pusat dan beberapa lokasi operasional. Ruang lingkup awal meliputi peninjauan konfigurasi jaringan, pengelolaan akses, serta rekomendasi peningkatan keamanan.', jadwal:'Selasa, 13.30 WIB', sumber:'WhatsApp', at:day(3,2), pic:null, stage:0, responded:false, note:'Inquiry belum direspons. Catatan SLA digunakan untuk mengamati apakah respons pertama dilakukan sebelum batas waktu.' },
    { nama:'Dewi Kartika', email:'dewi.kartika@ruang-inovasi.test', instansi:'PT Ruang Inovasi Bersama', jenis:'Swasta', kat:'Pengembangan Perangkat Lunak', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Permintaan awal aplikasi pencatatan pemeliharaan aset kantor, termasuk jadwal perawatan, penugasan teknisi, unggahan dokumentasi, dan rekap status pekerjaan.', jadwal:'Senin, 09.00 WIB', sumber:'Formulir web', at:day(6,3), pic:picDimas, stage:0, responded:false, note:'Inquiry baru diterima. PIC belum memberikan respons pertama; kebutuhan awal perlu ditinjau sebelum menghubungi calon klien.' },
    { nama:'Andra Wijaya', email:'andra.wijaya@daya-kreasi.test', instansi:'PT Daya Kreasi Mandiri', jenis:'Swasta', kat:'IT Infrastructure', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Permintaan peninjauan kapasitas jaringan dan server untuk mendukung pertumbuhan pengguna aplikasi internal. Data jumlah pengguna aktif dan spesifikasi server masih menunggu konfirmasi.', jadwal:'', sumber:'Email', at:day(21,1), pic:picRina, stage:0, responded:false, note:'Belum terdapat respons pertama. PIC perlu menghubungi calon klien dan melengkapi informasi kebutuhan teknis.' },
    { nama:'Nabila Safitri', email:'nabila@solusi-cipta.test', instansi:'PT Solusi Cipta Rekatama', jenis:'Swasta', kat:'Pengadaan Hardware & Software', tgt:'Lebih dari 3 bulan', ang:'Di bawah Rp100 juta', ket:'Permintaan informasi perangkat konferensi daring dan lisensi kolaborasi untuk ruang rapat. Calon klien masih membandingkan pilihan spesifikasi dan jumlah unit.', jadwal:'Rabu, 11.00 WIB', sumber:'WhatsApp', at:day(39,4), pic:picDimas, stage:0, responded:false, note:'Inquiry masih berada pada tahap baru. Belum ada catatan respons pertama sehingga status SLA perlu dipantau.' },
    { nama:'Rangga Pratama', email:'rangga@mitra-arsip.test', instansi:'PT Mitra Arsip Digital', jenis:'Swasta', kat:'Solusi IoT', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Permintaan awal purwarupa pemantauan kondisi ruang arsip menggunakan sensor suhu dan kelembapan, dilengkapi notifikasi serta ringkasan kondisi ruangan.', jadwal:'Jumat, 13.00 WIB', sumber:'Referral', at:day(63,2), pic:picRina, stage:0, responded:false, note:'Calon klien belum menerima respons pertama. Perlu tindak lanjut awal dan validasi ruang lingkup permintaan.' },

    // TAHAP 1 — DIKUALIFIKASI (7 prospek)
    { nama:'Mira Anggraini', email:'mira@lentera-solusi.test', instansi:'PT Lentera Solusi Digital', jenis:'Swasta', kat:'Solusi IoT', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Kebutuhan sistem pemantauan suhu dan kelembapan pada ruang penyimpanan dengan sensor IoT, pencatatan berkala, notifikasi ambang batas, serta dashboard pemantauan untuk petugas operasional.', jadwal:'Rabu, 09.30 WIB', sumber:'Formulir web', at:day(12), respOffset:1.2*H, pic:picRina, stage:1, responded:true, note:'Kualifikasi selesai. Kebutuhan utama, lokasi implementasi, dan calon pengguna telah dicatat. SLA respons pertama terpenuhi.' },
    { nama:'Fajar Nugraha', email:'fajar@bumi-pangan-reka.test', instansi:'PT Bumi Pangan Rekayasa', jenis:'Swasta', kat:'IT Infrastructure', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Permintaan peningkatan kapasitas server aplikasi internal, konfigurasi pencadangan, dan pemantauan ketersediaan layanan. Calon klien sedang mengumpulkan kebutuhan dari unit terkait.', jadwal:'Kamis, 14.00 WIB', sumber:'Referral', at:day(18), respOffset:5*H, pic:picDimas, stage:1, responded:true, note:'Kualifikasi awal dilakukan. Detail kapasitas server dan kebijakan pencadangan masih perlu divalidasi. Respons pertama tercatat setelah batas SLA simulasi.' },
    { nama:'Siska Maharani', email:'siska@karya-mekar.test', instansi:'PT Karya Mekar Industri', jenis:'Swasta', kat:'IT Professional Staffing', tgt:'Dalam 1 bulan', ang:'Di atas Rp500 juta', ket:'Permintaan tenaga profesional IT untuk mendukung pemeliharaan aplikasi dan basis data selama masa transisi sistem. Jumlah personel, durasi penugasan, serta kompetensi teknis sedang diklarifikasi.', jadwal:'Jumat, 10.00 WIB', sumber:'Telepon', at:day(24), respOffset:2*H, pic:picRina, stage:1, responded:true, note:'Kualifikasi kebutuhan tenaga ahli sedang berjalan. PIC telah mencatat kompetensi dan durasi penugasan yang perlu dikonfirmasi.' },
    { nama:'Vina Oktaviani', email:'vina@cakrawala-sistem.test', instansi:'PT Cakrawala Sistem Integrasi', jenis:'Swasta', kat:'Networking & Security', tgt:'Dalam 1 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Kebutuhan evaluasi segmentasi jaringan dan pengaturan hak akses untuk kantor pusat serta dua kantor cabang. Calon klien telah memberikan gambaran perangkat yang digunakan.', jadwal:'Selasa, 10.00 WIB', sumber:'Formulir web', at:day(9,2), respOffset:1*H, pic:picRina, stage:1, responded:true, note:'Kualifikasi awal selesai. Topologi jaringan dan jumlah lokasi telah dicatat; detail perangkat masih perlu diverifikasi. Respons pertama memenuhi SLA simulasi.' },
    { nama:'Yoga Prasetyo', email:'yoga@karya-solusi.test', instansi:'PT Karya Solusi Terapan', jenis:'BUMD', kat:'IT Professional Staffing', tgt:'1 sampai 3 bulan', ang:'Di atas Rp500 juta', ket:'Permintaan tenaga analis sistem dan pengembang aplikasi untuk mendukung pengembangan modul internal. Kompetensi, jumlah personel, dan durasi penugasan sedang dikonfirmasi.', jadwal:'Kamis, 09.30 WIB', sumber:'Telepon', at:day(27,3), respOffset:4.5*H, pic:picDimas, stage:1, responded:true, note:'Kualifikasi kebutuhan personel berlangsung. Respons pertama tercatat melewati batas SLA simulasi; PIC perlu melengkapi rincian kompetensi.' },
    { nama:'Salma Nuraini', email:'salma@pilar-konsultasi.test', instansi:'PT Pilar Konsultasi Teknologi', jenis:'Swasta', kat:'Pengembangan Perangkat Lunak', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Kebutuhan portal permintaan layanan internal dengan fitur formulir digital, persetujuan berjenjang, notifikasi, dan laporan permintaan berdasarkan unit.', jadwal:'Jumat, 13.30 WIB', sumber:'Email', at:day(45,1), respOffset:2*H, pic:picRina, stage:1, responded:true, note:'Kualifikasi kebutuhan dan pengguna utama telah dicatat. Respons pertama memenuhi SLA; prioritas modul masih perlu disepakati.' },
    { nama:'Bima Adinata', email:'bima@pratama-digital.test', instansi:'PT Pratama Digital Solusindo', jenis:'Swasta', kat:'IT Infrastructure', tgt:'Lebih dari 3 bulan', ang:'Di bawah Rp100 juta', ket:'Permintaan konsultasi pencadangan data dan pemantauan server untuk aplikasi operasional berskala kecil. Calon klien belum menentukan jadwal implementasi.', jadwal:'', sumber:'WhatsApp', at:day(69,2), respOffset:1.5*H, pic:picDimas, stage:1, responded:true, note:'Kualifikasi awal dilakukan melalui komunikasi dengan calon klien. Respons pertama memenuhi SLA; jadwal implementasi masih tentatif.' },

    // TAHAP 2 — KONSULTASI (7 prospek)
    { nama:'Aditya Prakoso', email:'aditya@bintang-data.test', instansi:'PT Bintang Data Persada', jenis:'Swasta', kat:'Pengembangan Perangkat Lunak', tgt:'Dalam 1 bulan', ang:'Di atas Rp500 juta', ket:'Pembahasan pengembangan aplikasi pengelolaan dokumen dan persetujuan internal. Sistem direncanakan memiliki pengaturan hak akses, jejak aktivitas, pencarian dokumen, serta laporan status persetujuan.', jadwal:'Senin, 13.00 WIB', sumber:'Formulir web', at:day(33), respOffset:1*H, pic:picRina, stage:2, responded:true, note:'Konsultasi kebutuhan telah dilakukan. Tim mencatat modul prioritas dan kebutuhan integrasi; tindak lanjut berupa penyusunan ruang lingkup awal.' },
    { nama:'Yuni Lestari', email:'yuni@mitra-kreasi.test', instansi:'PT Mitra Kreasi Utama', jenis:'BUMD', kat:'Pengadaan Hardware & Software', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Kebutuhan perangkat pemindai dokumen dan aplikasi pengarsipan digital untuk beberapa unit kerja. Calon klien meminta opsi spesifikasi perangkat dan gambaran proses migrasi dokumen.', jadwal:'Selasa, 09.00 WIB', sumber:'Email', at:day(42), respOffset:3*H, pic:picDimas, stage:2, responded:true, note:'Konsultasi awal membahas spesifikasi perangkat, volume dokumen, dan tahapan migrasi. Catatan kebutuhan akan menjadi dasar penawaran.' },
    { nama:'Reza Firmansyah', email:'reza@inovasi-angkasa.test', instansi:'PT Inovasi Angkasa Rekacipta', jenis:'Swasta', kat:'Networking & Security', tgt:'Lebih dari 3 bulan', ang:'Di bawah Rp100 juta', ket:'Konsultasi penataan jaringan kantor dan segmentasi akses untuk memisahkan jaringan tamu dengan jaringan internal. Implementasi direncanakan bertahap menyesuaikan anggaran.', jadwal:'Kamis, 15.00 WIB', sumber:'WhatsApp', at:day(48), respOffset:1.5*H, pic:picRina, stage:2, responded:true, note:'Konsultasi awal selesai. Calon klien meminta rekomendasi pendekatan bertahap agar sesuai dengan batas anggaran.' },
    { nama:'Cahya Putra', email:'cahya@integrasi-nusa.test', instansi:'PT Integrasi Nusa Teknologi', jenis:'Swasta', kat:'IT Infrastructure', tgt:'Dalam 1 bulan', ang:'Di atas Rp500 juta', ket:'Konsultasi peningkatan ketersediaan server aplikasi dan penataan mekanisme pencadangan. Tim calon klien meminta pembahasan arsitektur saat ini dan target pemulihan layanan.', jadwal:'Senin, 14.00 WIB', sumber:'Referral', at:day(15,2), respOffset:1*H, pic:picRina, stage:2, responded:true, note:'Konsultasi teknis telah berlangsung. Kebutuhan ketersediaan layanan dan pencadangan dicatat untuk penyusunan rekomendasi.' },
    { nama:'Intan Permatasari', email:'intan@ruang-data.test', instansi:'PT Ruang Data Nusantara', jenis:'Swasta', kat:'Pengembangan Perangkat Lunak', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Pembahasan sistem pengelolaan dokumen kontrak dengan pengingat masa berlaku, klasifikasi dokumen, pencarian, dan pembatasan akses berdasarkan peran.', jadwal:'Selasa, 13.00 WIB', sumber:'Formulir web', at:day(30,1), respOffset:3*H, pic:picDimas, stage:2, responded:true, note:'Konsultasi kebutuhan dilakukan dan alur pengelolaan dokumen telah dipetakan. Perlu konfirmasi format dokumen serta aturan retensi.' },
    { nama:'Rizky Ananda', email:'rizky@mekar-teknologi.test', instansi:'PT Mekar Teknologi Andalan', jenis:'Swasta', kat:'Solusi IoT', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Konsultasi sistem pencatatan konsumsi listrik pada beberapa area fasilitas. Pembahasan mencakup sensor, interval pengiriman data, dashboard, dan hak akses pengguna.', jadwal:'Rabu, 10.30 WIB', sumber:'Email', at:day(54,3), respOffset:1.5*H, pic:picRina, stage:2, responded:true, note:'Konsultasi awal selesai. Tim mencatat kebutuhan pemantauan energi dan perlu mengonfirmasi ketersediaan titik pemasangan sensor.' },
    { nama:'Tania Maharani', email:'tania@sinergi-layanan.test', instansi:'PT Sinergi Layanan Utama', jenis:'BUMD', kat:'IT Professional Staffing', tgt:'Lebih dari 3 bulan', ang:'Di bawah Rp100 juta', ket:'Pembahasan kebutuhan satu tenaga dukungan aplikasi untuk membantu pengujian dan dokumentasi sistem selama periode pemeliharaan.', jadwal:'Kamis, 15.30 WIB', sumber:'Telepon', at:day(75,1), respOffset:5*H, pic:picDimas, stage:2, responded:true, note:'Konsultasi kebutuhan personel telah dilakukan. Respons pertama melewati batas SLA simulasi; ketersediaan dan jadwal personel masih perlu diperiksa.' },

    // TAHAP 3 — PENAWARAN (7 prospek)
    { nama:'Dian Puspitasari', email:'dian@teras-digital.test', instansi:'PT Teras Digital Nusantara', jenis:'Swasta', kat:'Pengembangan Perangkat Lunak', tgt:'Dalam 1 bulan', ang:'Di atas Rp500 juta', ket:'Penawaran pengembangan sistem manajemen layanan pelanggan yang mengintegrasikan pencatatan permintaan, penugasan petugas, pemantauan penyelesaian, dan laporan kinerja layanan.', jadwal:'Rabu, 10.00 WIB', sumber:'Referral', at:day(57), respOffset:1*H, pic:picDimas, stage:3, responded:true, note:'Proposal teknis dan estimasi biaya telah disiapkan berdasarkan hasil konsultasi. Menunggu masukan calon klien terhadap ruang lingkup.' },
    { nama:'Hafiz Maulana', email:'hafiz@sentra-logistik.test', instansi:'PT Sentra Logistik Persada', jenis:'Swasta', kat:'IT Infrastructure', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Penawaran penataan infrastruktur jaringan untuk gudang dan kantor administrasi, termasuk perangkat jaringan, segmentasi koneksi, serta dokumentasi konfigurasi.', jadwal:'Kamis, 14.30 WIB', sumber:'Email', at:day(66), respOffset:2*H, pic:picRina, stage:3, responded:true, note:'Dokumen penawaran telah dikirim. PIC menunggu konfirmasi jadwal pembahasan teknis dan klarifikasi komponen biaya.' },
    { nama:'Citra Wulandari', email:'citra@pilar-energi-reka.test', instansi:'PT Pilar Energi Rekaan', jenis:'BUMN', kat:'IT Professional Staffing', tgt:'1 sampai 3 bulan', ang:'Di atas Rp500 juta', ket:'Penawaran penyediaan tenaga pengembang aplikasi dan administrator basis data untuk mendukung proyek internal selama periode penugasan tertentu. Kualifikasi personel dan skema penggantian tenaga dibahas dalam konsultasi.', jadwal:'Jumat, 09.00 WIB', sumber:'Formulir web', at:day(72), respOffset:4*H, pic:picDimas, stage:3, responded:true, note:'Penawaran personel dan skema penugasan telah disampaikan. Masih menunggu evaluasi dan umpan balik dari calon klien.' },
    { nama:'Farhan Akbar', email:'farhan@cakra-infrastruktur.test', instansi:'PT Cakra Infrastruktur Digital', jenis:'Swasta', kat:'Networking & Security', tgt:'Dalam 1 bulan', ang:'Di atas Rp500 juta', ket:'Penawaran penataan jaringan antarlokasi dengan segmentasi akses, dokumentasi konfigurasi, dan rekomendasi pemantauan. Ruang lingkup awal telah dibahas bersama tim teknis calon klien.', jadwal:'Senin, 10.30 WIB', sumber:'Referral', at:day(36,2), respOffset:1*H, pic:picDimas, stage:3, responded:true, note:'Penawaran teknis dan estimasi biaya telah disampaikan. Menunggu evaluasi calon klien dan kemungkinan penyesuaian ruang lingkup.' },
    { nama:'Laras Pertiwi', email:'laras@utama-rekayasa.test', instansi:'PT Utama Rekayasa Mandiri', jenis:'Swasta', kat:'Pengembangan Perangkat Lunak', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Penawaran aplikasi pengelolaan inventaris dengan pencatatan aset, perpindahan lokasi, peminjaman, dan laporan kondisi. Dokumen kebutuhan awal telah dikonfirmasi.', jadwal:'Selasa, 14.00 WIB', sumber:'Formulir web', at:day(60,1), respOffset:2*H, pic:picRina, stage:3, responded:true, note:'Proposal telah dikirim untuk ditinjau. PIC menunggu masukan terkait prioritas fitur dan jadwal implementasi.' },
    { nama:'Daffa Kurniawan', email:'daffa@mandala-solusi.test', instansi:'PT Mandala Solusi Rekacipta', jenis:'Swasta', kat:'Pengadaan Hardware & Software', tgt:'1 sampai 3 bulan', ang:'Di atas Rp500 juta', ket:'Penawaran perangkat jaringan dan lisensi keamanan untuk pembaruan infrastruktur kantor. Spesifikasi dan kebutuhan jumlah unit telah dibahas pada tahap konsultasi.', jadwal:'Rabu, 09.00 WIB', sumber:'Email', at:day(81,3), respOffset:4*H, pic:picDimas, stage:3, responded:true, note:'Penawaran telah disampaikan setelah respons pertama yang melewati batas SLA simulasi. Menunggu evaluasi dan konfirmasi calon klien.' },
    { nama:'Maya Kusuma', email:'maya@lentera-karya.test', instansi:'PT Lentera Karya Digital', jenis:'BUMD', kat:'IT Infrastructure', tgt:'Lebih dari 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Penawaran pemeliharaan server dan pemantauan infrastruktur berkala, termasuk laporan kondisi layanan dan rekomendasi tindak lanjut.', jadwal:'Jumat, 11.00 WIB', sumber:'WhatsApp', at:day(84,1), respOffset:1.5*H, pic:picRina, stage:3, responded:true, note:'Dokumen penawaran pemeliharaan telah dikirim. Calon klien meminta waktu untuk meninjau skema layanan dan periode kontrak.' },

    // TAHAP 4 — SELESAI (7 prospek)
    { nama:'Kevin Saputra', email:'kevin@aksara-sistem.test', instansi:'PT Aksara Sistem Terpadu', jenis:'Swasta', kat:'Pengembangan Perangkat Lunak', tgt:'Dalam 1 bulan', ang:'Di atas Rp500 juta', ket:'Pengembangan aplikasi inventaris dan peminjaman aset dengan pencatatan transaksi, persetujuan atasan, notifikasi pengembalian, dan rekapitulasi aset per unit.', jadwal:'', sumber:'Formulir web', at:day(78), respOffset:1*H, pic:picRina, stage:4, responded:true, note:'Kesepakatan kerja sama simulasi telah dikonfirmasi. Prospek dipindahkan ke tahap selesai sebagai contoh konversi berhasil.' },
    { nama:'Putri Amelia', email:'putri@cakra-layanan.test', instansi:'PT Cakra Layanan Mandiri', jenis:'BUMD', kat:'Solusi IoT', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Implementasi purwarupa pemantauan penggunaan energi pada fasilitas operasional, termasuk sensor, pengiriman data, dan tampilan ringkasan pemakaian.', jadwal:'', sumber:'Telepon', at:day(84), respOffset:2*H, pic:picDimas, stage:4, responded:true, note:'Kesepakatan simulasi tercapai setelah ruang lingkup dan jadwal disepakati. Data ini hanya untuk demonstrasi alur CRM.' },
    { nama:'Ilham Setiawan', email:'ilham@prima-rekayasa.test', instansi:'PT Prima Rekayasa Digital', jenis:'Swasta', kat:'Pengadaan Hardware & Software', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Pengadaan perangkat kerja dan lisensi perangkat lunak pendukung operasional tim lapangan. Kebutuhan telah disesuaikan dengan spesifikasi dan jadwal pengadaan calon klien.', jadwal:'', sumber:'Referral', at:day(87), respOffset:1.5*H, pic:picRina, stage:4, responded:true, note:'Prospek ditandai selesai untuk memperlihatkan contoh hasil konversi. Tidak merepresentasikan transaksi atau klien aktual.' },
    { nama:'Gilang Mahendra', email:'gilang@solusi-prima.test', instansi:'PT Solusi Prima Rekatama', jenis:'Swasta', kat:'Pengembangan Perangkat Lunak', tgt:'Dalam 1 bulan', ang:'Di atas Rp500 juta', ket:'Simulasi proyek aplikasi pemantauan permintaan layanan dan penugasan teknisi. Ruang lingkup, jadwal, dan kebutuhan pelaporan telah disepakati dalam skenario demonstrasi.', jadwal:'', sumber:'Referral', at:day(51,2), respOffset:1*H, pic:picDimas, stage:4, responded:true, note:'Prospek ditandai selesai sebagai simulasi konversi berhasil. Tidak merepresentasikan kontrak atau klien aktual.' },
    { nama:'Aulia Rahma', email:'aulia@karya-integra.test', instansi:'PT Karya Integra Nusantara', jenis:'Swasta', kat:'Networking & Security', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Simulasi pekerjaan evaluasi konfigurasi jaringan dan penyusunan rekomendasi penguatan kontrol akses. Hasil pembahasan dan ruang lingkup pekerjaan dianggap disepakati untuk kebutuhan demo.', jadwal:'', sumber:'Formulir web', at:day(66,3), respOffset:2*H, pic:picRina, stage:4, responded:true, note:'Tahap selesai digunakan untuk menampilkan contoh konversi prospek pada dashboard. Seluruh informasi bersifat fiktif.' },
    { nama:'Rafi Setiawan', email:'rafi@bina-sistem.test', instansi:'PT Bina Sistem Cemerlang', jenis:'BUMD', kat:'IT Professional Staffing', tgt:'1 sampai 3 bulan', ang:'Di atas Rp500 juta', ket:'Simulasi penyediaan tenaga penguji perangkat lunak untuk membantu pengujian fungsional dan dokumentasi hasil uji pada proyek aplikasi internal.', jadwal:'', sumber:'Telepon', at:day(78,2), respOffset:1.5*H, pic:picDimas, stage:4, responded:true, note:'Prospek ditutup sebagai contoh hasil konversi. Data tidak menunjukkan penempatan personel atau kerja sama aktual.' },
    { nama:'Niken Ayuningtyas', email:'niken@cakrawala-karya.test', instansi:'PT Cakrawala Karya Terpadu', jenis:'Swasta', kat:'Pengadaan Hardware & Software', tgt:'1 sampai 3 bulan', ang:'Rp100 juta sampai Rp500 juta', ket:'Simulasi pengadaan perangkat kerja dan lisensi aplikasi pendukung kolaborasi tim. Spesifikasi dan jumlah perangkat dianggap telah disepakati dalam skenario demonstrasi.', jadwal:'', sumber:'Email', at:day(87,3), respOffset:3*H, pic:picRina, stage:4, responded:true, note:'Prospek ditutup untuk menunjukkan alur penyelesaian pada pipeline. Data sepenuhnya fiktif dan hanya untuk demonstrasi.' },
  ];

  let inserted = 0;
  let skipped = 0;

  for (const item of leads) {
    const exists = await one(
      'select id from inquiries where lower(email)=lower($1) limit 1',
      [item.email]
    );
    if (exists) { skipped++; continue; }

    const result = await L.createInquiry({
      nama:item.nama, email:item.email, instansi:item.instansi, jenis:item.jenis,
      kat:item.kat, tgt:item.tgt, ang:item.ang, ket:item.ket,
      jadwal:item.jadwal, sumber:item.sumber,
    }, null, 'Seed Demo Bulanan', { at:item.at, picId:item.pic?.id || null });

    const firstResponse = item.responded ? item.at + item.respOffset : null;
    await query(
      'update leads set tahapan=$1, respons_pertama=$2 where id=$3',
      [item.stage, ts(firstResponse), result.leadId]
    );

    const actor = item.pic?.nama || manager.nama;
    for (let s = 1; s <= item.stage; s++) {
      const stageAt = item.at + Math.min(
        s * 5 * H,
        Math.max(H, (now - item.at) / (item.stage + 1))
      );

      await query(
        'insert into stage_history(lead_id,dari,ke,oleh,waktu) values($1,$2,$3,$4,$5)',
        [result.leadId, ST[s-1], ST[s], actor, ts(stageAt)]
      );
      await query(
        'insert into activities(lead_id,user_id,oleh,jenis,catatan,dibuat_pada) values($1,$2,$3,$4,$5,$6)',
        [result.leadId, item.pic?.id || manager.id, actor, 'Catatan', `Tahap ${ST[s]}: ${item.note}`, ts(stageAt)]
      );
    }

    if (item.stage === 0) {
      await query(
        'insert into activities(lead_id,user_id,oleh,jenis,catatan,dibuat_pada) values($1,$2,$3,$4,$5,$6)',
        [result.leadId, item.pic?.id || manager.id, actor, 'Catatan', item.note, ts(Math.min(now, item.at + H))]
      );
    }
    inserted++;
  }

  console.log(`Seed demo (35 prospek) selesai. Ditambahkan: ${inserted}; dilewati karena sudah ada: ${skipped}; total disiapkan: ${leads.length}.`);
  console.log('Rentang data: 90 hari terakhir. Seluruh instansi dan email merupakan data fiktif.');

  await pool.end();
})().catch(err => {
  console.error('Gagal menjalankan seed demo bulanan:', err.message);
  process.exit(1);
});