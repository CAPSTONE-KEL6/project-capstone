-- 006_p3_client_profile_closing_merge.sql
-- Profil klien B2B, perkiraan closing, dan dukungan merge klien ganda.

alter table clients
  add column if not exists alamat varchar(200) not null default '',
  add column if not exists kota varchar(100) not null default '',
  add column if not exists bidang_usaha varchar(120) not null default '',
  add column if not exists situs_web varchar(200) not null default '';

alter table leads
  add column if not exists perkiraan_closing date;

create index if not exists leads_perkiraan_closing on leads (perkiraan_closing) where perkiraan_closing is not null;

drop view if exists v_ringkasan_dashboard;
drop view if exists v_prospek;
create view v_prospek as
select i.nomor_tiket, i.nama_kontak, i.email, c.id as client_id, c.nama_instansi, c.jenis_instansi,
       c.alamat as client_alamat, c.kota as client_kota, c.bidang_usaha as client_bidang_usaha, c.situs_web as client_situs_web,
       k.nama as kategori, k.kelompok_skor, i.target_mulai, i.rentang_anggaran, i.keterangan, i.jadwal,
       i.sumber, i.dibuat_pada, i.volume, i.kode_kedaluwarsa, i.dianonimkan_pada, i.dihapus_pada,
       l.id as lead_id, i.id as inquiry_id, l.pic_id, u.nama as pic_nama,
       l.skor, l.prioritas, l.tahapan, s.nama as tahapan_nama, l.batas_sla, l.respons_pertama, l.rincian_skor,
       l.hasil, l.alasan_kalah, l.nilai_estimasi, l.mata_uang, l.ditutup_pada, l.perkiraan_closing,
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
