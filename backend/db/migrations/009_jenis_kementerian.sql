-- Jenis instansi "Kementerian" beserta skor awalnya (bisa diubah Manajer di Pengaturan).
-- Kolomnya dilebarkan dari 10 karakter. PostgreSQL menolak mengubah kolom yang dipakai view,
-- jadi ketiga view dihapus lalu dibuat lagi dengan isi yang sama (dari 001 dan 006).
drop view v_ringkasan_dashboard;
drop view v_prospek;
drop view v_profil_klien;

alter table clients drop constraint if exists clients_jenis_instansi_check;
alter table clients alter column jenis_instansi type varchar(20);
alter table clients add constraint clients_jenis_instansi_check check (jenis_instansi in ('BUMN', 'Swasta', 'BUMD', 'Pemda', 'Kementerian'));
insert into scoring_rules (komponen, kunci, nilai) values ('jenis', 'Kementerian', 20) on conflict (komponen, kunci) do nothing;

create view v_profil_klien as
select c.id, c.nama_instansi, c.jenis_instansi, count(i.id) as jumlah_inquiry,
       min(i.dibuat_pada) as inquiry_pertama, max(i.dibuat_pada) as inquiry_terakhir
from clients c left join inquiries i on i.client_id = c.id
group by c.id;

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
comment on view v_prospek is 'Satu baris per prospek dengan data inquiry, klien, PIC, dan status SLA.';

-- Supabase memberi akses Data API ke view baru secara otomatis; ditutup lagi seperti di 007.
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on v_prospek, v_profil_klien, v_ringkasan_dashboard from %I', r);
    end if;
  end loop;
end $$;
