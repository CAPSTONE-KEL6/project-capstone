-- =====================================================================
-- 002_data_referensi.sql
-- Nilai awal yang bisa diubah manajer lewat CRM: kategori layanan,
-- tahapan pipeline, bobot skor, batas prioritas, dan SLA.
-- Nilai bobot sama dengan konfigurasi v2 yang dipakai kode sebelumnya.
-- =====================================================================

insert into pipeline_stages (indeks, nama, final) values
  (0, 'Baru', false),
  (1, 'Dikualifikasi', false),
  (2, 'Konsultasi', false),
  (3, 'Penawaran', false),
  (4, 'Selesai', true);

insert into service_categories (nama, kelompok_skor, urutan) values
  ('Pengembangan Perangkat Lunak',   'tinggi',  1),
  ('Pengadaan Hardware & Software',  'tinggi',  2),
  ('IT Infrastructure',              'tinggi',  3),
  ('Solusi IoT',                     'tinggi',  4),
  ('IT Professional Staffing',       'tinggi',  5),
  ('Networking & Security',          'tinggi',  6),
  ('Kartu dan Chip Uang Elektronik', 'rendah',  7),
  ('Produk Prabayar',                'rendah',  8),
  ('Lainnya',                        'lainnya', 9);

insert into scoring_rules (komponen, kunci, nilai) values
  -- Urgensi kebutuhan (target mulai)
  ('tgt', 'Dalam 1 bulan', 30),
  ('tgt', '1 sampai 3 bulan', 20),
  ('tgt', 'Lebih dari 3 bulan', 10),
  -- Kejelasan anggaran ('' = belum ditentukan)
  ('ang', 'Di atas Rp500 juta', 25),
  ('ang', 'Rp100 juta sampai Rp500 juta', 20),
  ('ang', 'Di bawah Rp100 juta', 15),
  ('ang', '', 5),
  -- Kelengkapan keterangan (batas karakter dan poin)
  ('ket', 'ketStrongMin', 120),
  ('ket', 'ketMin', 80),
  ('ket', 'ketShortMin', 40),
  ('ket', 'ketStrongPts', 25),
  ('ket', 'ketPts', 20),
  ('ket', 'ketShortPts', 10),
  -- Kesesuaian layanan (mengikuti service_categories.kelompok_skor)
  ('kat', 'katHigh', 20),
  ('kat', 'katLow', 10),
  ('kat', 'katOther', 10);

insert into priority_rules (prioritas, skor_min, sla_jam_kerja) values
  ('Tinggi', 70, 2),
  ('Sedang', 40, 8),
  ('Rendah', 0, 16);
