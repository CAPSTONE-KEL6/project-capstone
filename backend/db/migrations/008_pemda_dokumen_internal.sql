-- Jenis instansi "Pemda" beserta skor awalnya (bisa diubah Manajer di Pengaturan).
alter table clients drop constraint if exists clients_jenis_instansi_check;
alter table clients add constraint clients_jenis_instansi_check check (jenis_instansi in ('BUMN', 'Swasta', 'BUMD', 'Pemda'));
insert into scoring_rules (komponen, kunci, nilai) values ('jenis', 'Pemda', 20) on conflict (komponen, kunci) do nothing;

-- Dokumen yang diunggah staf dari CRM bersifat internal: tidak tampil di halaman Cek Status klien.
alter table attachments add column internal boolean not null default false;
alter table attachments add column oleh varchar(100) not null default '';
