'use strict';
// Menambah prospek contoh yang lebih realistis (semua tahapan dan status SLA). JANGAN dijalankan pada data asli.
// Jalankan setelah `npm run seed:demo`:  npm run seed:extra
const L = require('../lib');
const { ST, ts } = L;
const { one, query, pool } = L.db;

(async () => {
await L.db.migrate();
const picRina = await one("select id from users where peran='pic' order by id limit 1");
const picDimas = await one("select id from users where peran='pic' order by id limit 1 offset 1");
const admin = await one("select id, nama from users where peran in ('manajer','admin') order by peran desc, id limit 1");

const H = 3600e3;
const D = 24 * H;
const now = Date.now();

const extraLeads = [
  // --- TAHAP 0: BARU (Belum direspons — simulasi SLA Aman vs Terlambat) ---
  {
    nama: 'Hendra Wijaya', email: 'hendra.w@pnri.co.id', instansi: 'Perum Percetakan Negara RI (PNRI)', jenis: 'BUMN',
    kat: 'Kartu dan Chip Uang Elektronik', tgt: 'Dalam 1 bulan', ang: 'Di atas Rp500 juta',
    ket: 'Kebutuhan pengadaan 300.000 keping chip kartu pintar berstandar EMV beserta personalisasi awal untuk proyek identitas perbankan nasional.',
    jadwal: 'Kamis, 10.00 WIB', sumber: 'Formulir web',
    at: now - 30 * 60e3, // masuk 30 menit lalu -> SLA Tinggi (2 jam) masih AMAN
    picId: picRina?.id || null, stage: 0, responded: false
  },
  {
    nama: 'Sari Wulandari', email: 'sari.procurement@purabarutama.com', instansi: 'PT Pura Barutama', jenis: 'Swasta',
    kat: 'Pengembangan Perangkat Lunak', tgt: 'Dalam 1 bulan', ang: 'Di atas Rp500 juta',
    ket: 'Pembangunan sistem pelacakan produksi kartu dan integrasi dashboard monitoring kualitas berbasis web dengan API ERP internal pabrik.',
    jadwal: 'Jumat, 09.30 WIB', sumber: 'Formulir web',
    at: now - 5 * H, // masuk 5 jam lalu -> SLA Tinggi (2 jam) TERLAMBAT (Overdue)
    picId: picDimas?.id || null, stage: 0, responded: false
  },
  {
    nama: 'Dedi Kurniawan', email: 'dedi@bankdki-syariah.co.id', instansi: 'PT Bank DKI', jenis: 'BUMD',
    kat: 'Networking & Security', tgt: '1 sampai 3 bulan', ang: 'Rp100 juta sampai Rp500 juta',
    ket: 'Audit keamanan jaringan cabang dan pembaruan firewall perangkat keras untuk mendukung standar kepatuhan operasional perbankan daerah.',
    jadwal: 'Kamis, 14.00 WIB', sumber: 'Email',
    at: now - 14 * H, // masuk 14 jam lalu -> SLA Sedang (8 jam) TERLAMBAT
    picId: null, stage: 0, responded: false
  },
  {
    nama: 'Taufik Hidayat', email: 'taufik@majubersama.id', instansi: 'CV Maju Bersama Logistik', jenis: 'Swasta',
    kat: 'Produk Prabayar', tgt: 'Lebih dari 3 bulan', ang: 'Di bawah Rp100 juta',
    ket: 'Tanya estimasi harga cetak kartu prabayar untuk member pelanggan.',
    jadwal: '', sumber: 'WhatsApp',
    at: now - 2 * H, // masuk 2 jam lalu -> SLA Rendah (16 jam) masih AMAN
    picId: null, stage: 0, responded: false
  },

  // --- TAHAP 1: DIKUALIFIKASI ---
  {
    nama: 'Rizky Pratama', email: 'rizky@cardsindo.co.id', instansi: 'PT Cardsindo Tiga Perkasa', jenis: 'Swasta',
    kat: 'Pengadaan Hardware & Software', tgt: 'Dalam 1 bulan', ang: 'Di atas Rp500 juta',
    ket: 'Pengadaan 100.000 unit kartu pintar dan perangkat pembaca kartu (smart card reader) beserta lisensi perangkat lunak manajemen kunci.',
    jadwal: 'Kamis, 10.00 WIB', sumber: 'Formulir web',
    at: now - 2 * D, respOffset: 45 * 60e3, // direspons 45 menit (SLA Terpenuhi)
    picId: picRina?.id || null, stage: 1, responded: true,
    note: 'Kualifikasi awal selesai, spesifikasi teknis chip dan volume 100 ribu unit sudah terverifikasi.'
  },
  {
    nama: 'Nadia Kusuma', email: 'nadia.it@jasamarga.co.id', instansi: 'PT Jasa Marga (Persero) Tbk', jenis: 'BUMN',
    kat: 'Solusi IoT', tgt: '1 sampai 3 bulan', ang: 'Di atas Rp500 juta',
    ket: 'Integrasi sensor pemantau gerbang otomatis dan pembaca kartu uang elektronik nirsentuh pada 12 ruas gerbang tol utama.',
    jadwal: 'Jumat, 09.30 WIB', sumber: 'Referral',
    at: now - 3 * D, respOffset: 1.5 * H,
    picId: picDimas?.id || null, stage: 1, responded: true,
    note: 'Sudah dijadwalkan survei teknis kebutuhan perangkat IoT dengan tim infrastruktur klien.'
  },
  {
    nama: 'Bambang Sutrisno', email: 'bambang@transjakarta.co.id', instansi: 'PT Transportasi Jakarta', jenis: 'BUMD',
    kat: 'IT Infrastructure', tgt: '1 sampai 3 bulan', ang: 'Rp100 juta sampai Rp500 juta',
    ket: 'Peningkatan kapasitas server lokal dan sistem pencadangan data harian untuk terminal transaksi tiket elektronik.',
    jadwal: '', sumber: 'Formulir web',
    at: now - 4 * D, respOffset: 10 * H, // respons agak lambat
    picId: picRina?.id || null, stage: 1, responded: true,
    note: 'Dokumen KAK sudah diterima, sedang dicocokkan dengan stok perangkat keras.'
  },
  {
    nama: 'Lina Marlina', email: 'lina@koperasisejahtera.org', instansi: 'Koperasi Karyawan Sejahtera', jenis: 'Swasta',
    kat: 'Lainnya', tgt: 'Lebih dari 3 bulan', ang: '',
    ket: 'Ingin konsultasi pembuatan kartu identitas anggota sekaligus akses kantin.',
    jadwal: '', sumber: 'Telepon',
    at: now - 5 * D, respOffset: 6 * H,
    picId: picDimas?.id || null, stage: 1, responded: true,
    note: 'Anggaran masih menunggu persetujuan rapat pengurus bulan depan.'
  },

  // --- TAHAP 2: KONSULTASI ---
  {
    nama: 'Arif Budiman', email: 'arif.b@mpro-tech.co.id', instansi: 'PT M-Pro Teknologi Indonesia', jenis: 'Swasta',
    kat: 'Kartu dan Chip Uang Elektronik', tgt: 'Dalam 1 bulan', ang: 'Di atas Rp500 juta',
    ket: 'Kerja sama suplai rutin kartu berbasis chip dan pita magnetik serta dukungan teknis enkripsi data untuk mitra perbankan.',
    jadwal: 'Kamis, 14.00 WIB', sumber: 'Formulir web',
    at: now - 6 * D, respOffset: 30 * 60e3,
    picId: picRina?.id || null, stage: 2, responded: true,
    note: 'Rapat teknis pertama berjalan lancar; klien meminta sampel kartu uji coba sebelum penawaran harga.'
  },
  {
    nama: 'Dewi Anggraini', email: 'dewi@pelindo.co.id', instansi: 'PT Pelabuhan Indonesia (Persero)', jenis: 'BUMN',
    kat: 'IT Professional Staffing', tgt: '1 sampai 3 bulan', ang: 'Rp100 juta sampai Rp500 juta',
    ket: 'Penyediaan 6 tenaga ahli pengembang aplikasi dan administrator basis data selama 6 bulan untuk proyek digitalisasi pelabuhan.',
    jadwal: 'Kamis, 10.00 WIB', sumber: 'Email',
    at: now - 7 * D, respOffset: 2 * H,
    picId: picDimas?.id || null, stage: 2, responded: true,
    note: 'CV kandidat tenaga ahli sudah dikirimkan, menunggu jadwal wawancara teknis user.'
  },
  {
    nama: 'Farhan Syahputra', email: 'farhan@rsudpasar-rebo.go.id', instansi: 'RSUD Pasar Rebo', jenis: 'BUMD',
    kat: 'Pengembangan Perangkat Lunak', tgt: '1 sampai 3 bulan', ang: 'Rp100 juta sampai Rp500 juta',
    ket: 'Pengembangan modul antrean pasien terintegrasi kios mandiri dan sistem pelaporan manajemen rumah sakit.',
    jadwal: 'Jumat, 09.30 WIB', sumber: 'Formulir web',
    at: now - 8 * D, respOffset: 3 * H,
    picId: picRina?.id || null, stage: 2, responded: true,
    note: 'Demo prototipe alur antrean sudah dipresentasikan kepada kepala instalasi IT.'
  },

  // --- TAHAP 3: PENAWARAN ---
  {
    nama: 'Eko Prasetyo', email: 'eko.p@bri-agro.co.id', instansi: 'PT Bank Raya Indonesia Tbk', jenis: 'BUMN',
    kat: 'Pengembangan Perangkat Lunak', tgt: 'Dalam 1 bulan', ang: 'Di atas Rp500 juta',
    ket: 'Pengembangan portal layanan mitra korporasi dan integrasi sistem manajemen prospek dengan keamanan standar perbankan.',
    jadwal: 'Kamis, 10.00 WIB', sumber: 'Formulir web',
    at: now - 10 * D, respOffset: 40 * 60e3,
    picId: picRina?.id || null, stage: 3, responded: true,
    note: 'Dokumen proposal teknis dan RAB final telah dikirimkan ke komite pengadaan klien.'
  },
  {
    nama: 'Maya Safitri', email: 'maya@indofood-cbp.co.id', instansi: 'PT Indofood CBP Sukses Makmur', jenis: 'Swasta',
    kat: 'Pengadaan Hardware & Software', tgt: '1 sampai 3 bulan', ang: 'Di atas Rp500 juta',
    ket: 'Pengadaan 45 unit perangkat pemindai gudang industri beserta perangkat lunak inventori terpusat untuk 3 pabrik.',
    jadwal: 'Kamis, 14.00 WIB', sumber: 'Referral',
    at: now - 11 * D, respOffset: 1.5 * H,
    picId: picDimas?.id || null, stage: 3, responded: true,
    note: 'Sedang tahap negosiasi termin pembayaran dan garansi purnajual perangkat.'
  },

  // --- TAHAP 4: SELESAI (Konversi Berhasil) ---
  {
    nama: 'Galih Permana', email: 'galih@kai-commuter.co.id', instansi: 'PT Kereta Commuter Indonesia', jenis: 'BUMN',
    kat: 'Kartu dan Chip Uang Elektronik', tgt: 'Dalam 1 bulan', ang: 'Di atas Rp500 juta',
    ket: 'Pengadaan batch lanjutan kartu uang elektronik transportasi komuter beserta pengujian kompatibilitas pembaca gerbang.',
    jadwal: 'Kamis, 10.00 WIB', sumber: 'Formulir web',
    at: now - 15 * D, respOffset: 25 * 60e3,
    picId: picRina?.id || null, stage: 4, responded: true,
    note: 'Purchase Order (PO) resmi telah ditandatangani dan diteruskan ke bagian pengiriman.'
  },
  {
    nama: 'Rina Oktaviani', email: 'rina.o@mitrakeluarga.com', instansi: 'PT Mitra Keluarga Karyasehat Tbk', jenis: 'Swasta',
    kat: 'Networking & Security', tgt: '1 sampai 3 bulan', ang: 'Rp100 juta sampai Rp500 juta',
    ket: 'Implementasi segmentasi jaringan VLAN dan sistem deteksi intrusi pada jaringan operasional rumah sakit.',
    jadwal: 'Jumat, 09.30 WIB', sumber: 'Email',
    at: now - 18 * D, respOffset: 1 * H,
    picId: picDimas?.id || null, stage: 4, responded: true,
    note: 'Kesepakatan kontrak kerja sama selesai dan proyek masuk tahap pelaksanaan.'
  }
];

let count = 0;
for (const item of extraLeads) {
  const res = await L.createInquiry(
    {
      nama: item.nama, email: item.email, instansi: item.instansi, jenis: item.jenis,
      kat: item.kat, tgt: item.tgt, ang: item.ang, ket: item.ket,
      jadwal: item.jadwal, sumber: item.sumber
    },
    null,
    'Seed Extra',
    { at: item.at, picId: item.picId }
  );

  // Atur respons pertama jika sudah direspons
  const firstResp = item.responded ? item.at + (item.respOffset || H) : null;
  await query('update leads set tahapan=$1, respons_pertama=$2 where id=$3', [item.stage, ts(firstResp), res.leadId]);

  // Catat riwayat perpindahan tahapan secara berurutan
  const actorName = item.picId === picDimas?.id ? 'Dimas' : (item.picId === picRina?.id ? 'Rina' : (admin?.nama || 'Manajer'));
  for (let s = 1; s <= item.stage; s++) {
    await query('insert into stage_history(lead_id,dari,ke,oleh,waktu) values($1,$2,$3,$4,$5)',
      [res.leadId, ST[s - 1], ST[s], actorName, ts(item.at + s * 6 * H)]);
  }

  // Tambahkan catatan aktivitas jika ada
  if (item.note) {
    await query('insert into activities(lead_id,user_id,oleh,jenis,catatan,dibuat_pada) values($1,$2,$3,$4,$5,$6)',
      [res.leadId, item.picId || admin?.id || null, actorName, 'Catatan', item.note, ts(firstResp || (item.at + 2 * H))]);
  }
  count++;
}
console.log(`Data contoh tambahan dimuat (${count} prospek).`);
await pool.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
