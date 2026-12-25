-- 005_p2_legal_retensi_kontak.sql
-- P2/P3: checklist kelengkapan legal (Tabel 10), kedaluwarsa kode akses, penanda retensi UU PDP,
-- kontak per klien, captcha sekali pakai, dan pembatasan lampiran PDF/DOCX.

alter table inquiries
  add column if not exists kode_kedaluwarsa timestamptz not null default (now() + interval '90 days'),
  add column if not exists dianonimkan_pada timestamptz,
  add column if not exists dihapus_pada timestamptz,
  add column if not exists retensi_catatan varchar(200);
create index if not exists inquiries_retensi on inquiries (dibuat_pada) where dianonimkan_pada is null and dihapus_pada is null;
create index if not exists inquiries_kode_kedaluwarsa on inquiries (kode_kedaluwarsa);

delete from attachments where tipe not in ('pdf', 'docx');
alter table attachments drop constraint if exists attachments_tipe_check;
alter table attachments add constraint attachments_tipe_check check (tipe in ('pdf', 'docx'));

create table if not exists contacts (
  id              bigint generated always as identity primary key,
  client_id       bigint       not null references clients(id) on delete cascade,
  inquiry_id      bigint       references inquiries(id) on delete cascade,
  nama            varchar(100) not null,
  jabatan         varchar(100) not null default '',
  email           varchar(120) not null default '',
  telepon         varchar(30)  not null default '',
  utama           boolean      not null default false,
  dibuat_pada     timestamptz  not null default now(),
  diperbarui_pada timestamptz  not null default now()
);
create index if not exists contacts_client on contacts (client_id, utama desc, id);
create index if not exists contacts_inquiry on contacts (inquiry_id) where inquiry_id is not null;
create trigger contacts_diperbarui before update on contacts
  for each row execute function set_diperbarui_pada();

create table if not exists legal_checklist (
  id               bigint generated always as identity primary key,
  inquiry_id       bigint       not null references inquiries(id) on delete cascade,
  komponen         varchar(30)  not null check (komponen in ('akta', 'NIB', 'NPWP', 'identitas_pengurus', 'perizinan_khusus', 'pks_po')),
  status           varchar(10)  not null default 'belum' check (status in ('lengkap', 'belum')),
  catatan          varchar(300) not null default '',
  diperbarui_oleh  varchar(100) not null default '',
  diperbarui_pada  timestamptz  not null default now(),
  unique (inquiry_id, komponen)
);
create index if not exists legal_checklist_inquiry on legal_checklist (inquiry_id);
create trigger legal_checklist_diperbarui before update on legal_checklist
  for each row execute function set_diperbarui_pada();

insert into legal_checklist(inquiry_id, komponen)
select i.id, k.komponen
from inquiries i
cross join (values ('akta'), ('NIB'), ('NPWP'), ('identitas_pengurus'), ('perizinan_khusus'), ('pks_po')) as k(komponen)
on conflict (inquiry_id, komponen) do nothing;

create table if not exists captcha_challenges (
  id            char(24)    primary key,
  jawaban_hash  char(64)    not null,
  kedaluwarsa   timestamptz not null,
  dipakai_pada  timestamptz,
  alamat_ip     varchar(64),
  dibuat_pada   timestamptz not null default now()
);
create index if not exists captcha_kedaluwarsa on captcha_challenges (kedaluwarsa);

drop view if exists v_ringkasan_dashboard;
drop view if exists v_prospek;
create view v_prospek as
select i.nomor_tiket, i.nama_kontak, i.email, c.id as client_id, c.nama_instansi, c.jenis_instansi,
       k.nama as kategori, k.kelompok_skor, i.target_mulai, i.rentang_anggaran, i.keterangan, i.jadwal,
       i.sumber, i.dibuat_pada, i.volume, i.kode_kedaluwarsa, i.dianonimkan_pada, i.dihapus_pada,
       l.id as lead_id, i.id as inquiry_id, l.pic_id, u.nama as pic_nama,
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
left join users u on u.id = l.pic_id
where i.dihapus_pada is null;

create view v_ringkasan_dashboard as
select count(*)                                             as total_prospek,
       count(*) filter (where tahapan = 0)                  as baru,
       count(*) filter (where tahapan = 4)                  as selesai,
       count(*) filter (where status_sla = 'Melewati SLA')  as melewati_sla,
       round(avg(extract(epoch from (respons_pertama - dibuat_pada)) / 3600)
             filter (where respons_pertama is not null)::numeric, 1) as rata_jam_respons
from v_prospek;
