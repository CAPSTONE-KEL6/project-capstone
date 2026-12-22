-- 003_peningkatan_crm_keamanan.sql
-- Tambahan untuk CRM B2B (hasil deal/nilai) dan keamanan (rate limit/login attempt persisten).

alter table leads
  add column if not exists hasil varchar(10) check (hasil in ('menang', 'kalah')),
  add column if not exists alasan_kalah varchar(300) not null default '',
  add column if not exists nilai_estimasi numeric(14,2) check (nilai_estimasi is null or nilai_estimasi >= 0),
  add column if not exists mata_uang varchar(3) not null default 'IDR',
  add column if not exists ditutup_pada timestamptz;

alter table users
  add column if not exists password_diubah_pada timestamptz;

create table if not exists auth_throttle (
  kunci varchar(200) primary key,
  jumlah integer not null default 0,
  jendela_mulai timestamptz not null default now(),
  terkunci_sampai timestamptz
);
create index if not exists auth_throttle_terkunci on auth_throttle (terkunci_sampai);

create table if not exists notifications (
  id bigint generated always as identity primary key,
  user_id bigint references users(id) on delete cascade,
  jenis varchar(40) not null,
  judul varchar(160) not null,
  isi varchar(500) not null default '',
  tiket varchar(20) not null default '',
  dibaca_pada timestamptz,
  dibuat_pada timestamptz not null default now()
);
create index if not exists notifications_user_belum_baca on notifications (user_id, dibuat_pada desc) where dibaca_pada is null;

-- view diperbarui agar membawa field deal
drop view if exists v_ringkasan_dashboard;
drop view if exists v_prospek;
create view v_prospek as
select i.nomor_tiket, i.nama_kontak, i.email, c.id as client_id, c.nama_instansi, c.jenis_instansi,
       k.nama as kategori, k.kelompok_skor, i.target_mulai, i.rentang_anggaran, i.keterangan, i.jadwal,
       i.sumber, i.dibuat_pada, l.id as lead_id, i.id as inquiry_id, l.pic_id, u.nama as pic_nama,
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
