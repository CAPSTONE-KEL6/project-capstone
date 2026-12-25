-- 004_scoring_volume_pesan_tiket.sql
-- Menambah volume/jumlah kebutuhan, komponen skor jenis instansi & volume (Tabel 8),
-- dan pesan tim ke klien untuk portal status (FR-10).

alter table inquiries
  add column if not exists volume integer check (volume is null or volume >= 0);

create table if not exists ticket_messages (
  id bigint generated always as identity primary key,
  inquiry_id bigint not null references inquiries(id) on delete cascade,
  user_id bigint references users(id) on delete set null,
  pengirim varchar(100) not null,
  isi text not null check (char_length(isi) between 1 and 2000),
  dibuat_pada timestamptz not null default now()
);
create index if not exists ticket_messages_inquiry on ticket_messages (inquiry_id, dibuat_pada, id);

-- Komponen skor jenis instansi (Tabel 8)
insert into scoring_rules (komponen, kunci, nilai) values
  ('jenis', 'BUMN', 40),
  ('jenis', 'Swasta', 25),
  ('jenis', 'BUMD', 20)
on conflict (komponen, kunci) do update set nilai = excluded.nilai;

-- Batas nilai scoring_rules diperluas untuk menyimpan ambang volume (bukan hanya poin)
alter table scoring_rules drop constraint if exists scoring_rules_nilai_check;
alter table scoring_rules add constraint scoring_rules_nilai_check check (nilai >= 0 and nilai <= 1000000000);

-- Komponen skor volume/jumlah kebutuhan (tier; kosong = 0). Total skor di-cap 100.
insert into scoring_rules (komponen, kunci, nilai) values
  ('vol', 'volHighMin', 10000),
  ('vol', 'volHighPts', 10),
  ('vol', 'volMidMin', 1000),
  ('vol', 'volMidPts', 5),
  ('vol', 'volLowPts', 0)
on conflict (komponen, kunci) do update set nilai = excluded.nilai;

-- Sesuaikan bobot ke Tabel 8 (target, anggaran, keterangan, kategori, SLA Rendah 2 hari kerja)
insert into scoring_rules (komponen, kunci, nilai) values
  ('tgt', 'Dalam 1 bulan', 25),
  ('tgt', '1 sampai 3 bulan', 15),
  ('tgt', 'Lebih dari 3 bulan', 5),
  ('ang', 'Di atas Rp500 juta', 25),
  ('ang', 'Rp100 juta sampai Rp500 juta', 15),
  ('ang', 'Di bawah Rp100 juta', 8),
  ('ang', '', 0),
  ('ket', 'ketStrongMin', 80),
  ('ket', 'ketMin', 80),
  ('ket', 'ketShortMin', 0),
  ('ket', 'ketStrongPts', 10),
  ('ket', 'ketPts', 10),
  ('ket', 'ketShortPts', 0),
  ('kat', 'katHigh', 10),
  ('kat', 'katLow', 5),
  ('kat', 'katOther', 5)
on conflict (komponen, kunci) do update set nilai = excluded.nilai;

insert into priority_rules (prioritas, skor_min, sla_jam_kerja) values
  ('Tinggi', 70, 2),
  ('Sedang', 40, 8),
  ('Rendah', 0, 16)
on conflict (prioritas) do update set skor_min = excluded.skor_min, sla_jam_kerja = excluded.sla_jam_kerja;

-- View diperbarui agar membawa volume
drop view if exists v_ringkasan_dashboard;
drop view if exists v_prospek;
create view v_prospek as
select i.nomor_tiket, i.nama_kontak, i.email, c.id as client_id, c.nama_instansi, c.jenis_instansi,
       k.nama as kategori, k.kelompok_skor, i.target_mulai, i.rentang_anggaran, i.keterangan, i.jadwal,
       i.sumber, i.dibuat_pada, i.volume, l.id as lead_id, i.id as inquiry_id, l.pic_id, u.nama as pic_nama,
       l.skor, l.prioritas, l.tahapan, s.nama as tahapan_nama, l.batas_sla, l.respons_pertama, l.rincian_skor,
       l.hasil, l.alasan_kalah, l.nilai_estimasi, l.mata_uang, l.ditutup_pada,
       case
         when l.respons_pertama is not null then
           case when l.respons_pertama <= l.batas_sla then 'Terpenuhi' else 'Terlambat direspons' end
         when now() > l.batas_sla then 'Melewati SLA'
         else 'Dalam SLA'
       end as status_sla
from leads l
join inquiries i on i.id = l.inquiry_id
join clients c on c.id = i.client_id
join service_categories k on k.id = i.kategori_id
join pipeline_stages s on s.indeks = l.tahapan
left join users u on u.id = l.pic_id;

create view v_ringkasan_dashboard as
select count(*)                                             as total_prospek,
       count(*) filter (where tahapan = 0)                  as baru,
       count(*) filter (where tahapan = 4)                  as selesai,
       count(*) filter (where status_sla = 'Melewati SLA')  as melewati_sla,
       round(avg(extract(epoch from (respons_pertama - dibuat_pada)) / 3600)
             filter (where respons_pertama is not null)::numeric, 1) as rata_jam_respons
from v_prospek;
