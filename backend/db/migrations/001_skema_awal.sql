-- =====================================================================
-- 001_skema_awal.sql
-- Skema PostgreSQL Website Company Profile & CRM-lite PT Indo Buana Berkah
-- Dijalankan otomatis oleh `npm run db:migrate` (atau saat server start).
-- Semua waktu disimpan sebagai timestamptz; API tetap mengirim epoch milidetik.
-- =====================================================================

-- Fungsi bantu: timestamptz -> epoch milidetik (bentuk waktu di API)
create or replace function epoch_ms(t timestamptz) returns bigint
language sql immutable parallel safe
as $$ select (extract(epoch from t) * 1000)::bigint $$;

-- Fungsi bantu: kolom diperbarui_pada terisi otomatis
create or replace function set_diperbarui_pada() returns trigger
language plpgsql as $$
begin
  new.diperbarui_pada := now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- 1. Akun staf (admin/owner, manajer, PIC) dan sesi login
-- ---------------------------------------------------------------------
create table users (
  id              bigint generated always as identity primary key,
  nama            varchar(100) not null,
  email           varchar(120) not null,
  password_hash   text         not null,              -- bcrypt ($2a$/$2b$)
  peran           varchar(10)  not null check (peran in ('admin', 'manajer', 'pic')),
  aktif           boolean      not null default true,
  login_terakhir  timestamptz,
  dibuat_pada     timestamptz  not null default now(),
  diperbarui_pada timestamptz  not null default now(),
  constraint users_email_huruf_kecil check (email = lower(email))
);
create unique index users_email_unik on users (email);
create trigger users_diperbarui before update on users
  for each row execute function set_diperbarui_pada();
comment on table users is 'Akun staf internal. admin = Owner (pantau), manajer = pengelola CRM, pic = sales.';

create table sessions (
  id          char(64)    primary key,                -- sha256 dari token cookie, token asli tidak disimpan
  user_id     bigint      not null references users(id) on delete cascade,
  kedaluwarsa timestamptz not null,
  dibuat_pada timestamptz not null default now(),
  alamat_ip   varchar(64)
);
create index sessions_user on sessions (user_id);
create index sessions_kedaluwarsa on sessions (kedaluwarsa);

-- ---------------------------------------------------------------------
-- 2. Data referensi yang bisa diatur manajer (NFR-08)
-- ---------------------------------------------------------------------
create table service_categories (
  id           smallint generated always as identity primary key,
  nama         varchar(60) not null unique,
  kelompok_skor varchar(10) not null default 'tinggi'
               check (kelompok_skor in ('tinggi', 'rendah', 'lainnya')),
  urutan       smallint    not null default 0,
  aktif        boolean     not null default true
);
comment on column service_categories.kelompok_skor is 'Menentukan poin "Kesesuaian layanan": tinggi = katHigh, rendah = katLow, lainnya = katOther.';

create table scoring_rules (
  komponen varchar(20) not null,                       -- tgt, ang, ket, kat
  kunci    varchar(60) not null,                       -- pilihan formulir atau nama parameter
  nilai    numeric(8,2) not null check (nilai >= 0 and nilai <= 1000),
  primary key (komponen, kunci)
);
comment on table scoring_rules is 'Bobot lead scoring (Tabel 8 proposal). Disusun ulang menjadi objek Config di API.';

create table priority_rules (
  prioritas     varchar(10) primary key check (prioritas in ('Tinggi', 'Sedang', 'Rendah')),
  skor_min      smallint     not null check (skor_min between 0 and 1000),
  sla_jam_kerja numeric(6,2) not null check (sla_jam_kerja >= 0 and sla_jam_kerja <= 1000)
);
comment on table priority_rules is 'Batas skor per prioritas dan SLA respons pertama dalam jam kerja (Tabel 9 proposal).';

create table pipeline_stages (
  indeks  smallint    primary key,
  nama    varchar(30) not null unique,
  final   boolean     not null default false
);

-- ---------------------------------------------------------------------
-- 3. Klien, inquiry, lampiran
-- ---------------------------------------------------------------------
create table clients (
  id             bigint generated always as identity primary key,
  nama_instansi  varchar(150) not null unique,
  jenis_instansi varchar(10)  not null check (jenis_instansi in ('BUMN', 'Swasta', 'BUMD')),
  dibuat_pada    timestamptz  not null default now()
);
comment on table clients is 'Profil klien (FR-15): semua inquiry dari satu instansi terkumpul di sini.';

create table inquiries (
  id               bigint generated always as identity primary key,
  nomor_tiket      varchar(20)  not null unique check (nomor_tiket ~ '^IBB-[0-9]{4}-[0-9]{4,}$'),
  client_id        bigint       not null references clients(id),
  kategori_id      smallint     not null references service_categories(id),
  nama_kontak      varchar(100) not null,
  email            varchar(120) not null,
  target_mulai     varchar(30)  not null,
  rentang_anggaran varchar(40)  not null default '',
  keterangan       text         not null check (char_length(keterangan) <= 3000),
  jadwal           varchar(40)  not null default '',
  persetujuan      boolean      not null check (persetujuan),   -- UU PDP: wajib dicentang
  persetujuan_pada timestamptz  not null default now(),
  sumber           varchar(20)  not null default 'Formulir web'
                   check (sumber in ('Formulir web', 'Email', 'WhatsApp', 'Telepon', 'Referral', 'Lainnya')),
  kode_hash        char(64)     not null,             -- sha256 kode akses status tiket
  dibuat_pada      timestamptz  not null default now()
);
create index inquiries_client on inquiries (client_id);
create index inquiries_dibuat on inquiries (dibuat_pada desc);
create index inquiries_kategori on inquiries (kategori_id);

create table attachments (
  id          bigint generated always as identity primary key,
  inquiry_id  bigint       not null references inquiries(id) on delete cascade,
  nama_berkas varchar(120) not null,                  -- nama asli (sudah dibersihkan)
  nama_simpan varchar(80)  not null unique,           -- nama acak di folder uploads
  tipe        varchar(5)   not null check (tipe in ('pdf', 'doc', 'docx', 'xls', 'xlsx')),
  ukuran_kb   integer      not null check (ukuran_kb between 0 and 5120),
  dibuat_pada timestamptz  not null default now()
);
create index attachments_inquiry on attachments (inquiry_id);

-- ---------------------------------------------------------------------
-- 4. CRM: prospek, riwayat tahapan, aktivitas & pengingat
-- ---------------------------------------------------------------------
create table leads (
  id              bigint generated always as identity primary key,
  inquiry_id      bigint      not null unique references inquiries(id) on delete cascade,
  pic_id          bigint      references users(id) on delete set null,
  skor            smallint    not null check (skor >= 0),
  prioritas       varchar(10) not null references priority_rules(prioritas),
  tahapan         smallint    not null default 0 references pipeline_stages(indeks),
  batas_sla       timestamptz not null,
  respons_pertama timestamptz,
  rincian_skor    jsonb       not null default '{}'::jsonb,
  diperbarui_pada timestamptz not null default now()
);
create index leads_tahapan on leads (tahapan);
create index leads_pic on leads (pic_id);
create index leads_sla_terbuka on leads (batas_sla) where respons_pertama is null;
create trigger leads_diperbarui before update on leads
  for each row execute function set_diperbarui_pada();

create table stage_history (
  id      bigint generated always as identity primary key,
  lead_id bigint      not null references leads(id) on delete cascade,
  dari    varchar(30) not null,
  ke      varchar(30) not null,
  user_id bigint      references users(id) on delete set null,
  oleh    varchar(100) not null,                      -- nama pelaku saat itu (NFR-07)
  waktu   timestamptz not null default now()
);
create index stage_history_lead on stage_history (lead_id, id);

create table activities (
  id          bigint generated always as identity primary key,
  lead_id     bigint       not null references leads(id) on delete cascade,
  user_id     bigint       references users(id) on delete set null,
  oleh        varchar(100) not null,
  jenis       varchar(30)  not null check (jenis in ('Email', 'Telepon / WhatsApp', 'Rapat', 'Catatan')),
  catatan     text         not null check (char_length(catatan) <= 1000),
  pengingat   timestamptz,
  selesai     boolean      not null default false,
  dibuat_pada timestamptz  not null default now()
);
create index activities_lead on activities (lead_id, id);
create index activities_pengingat_aktif on activities (pengingat) where pengingat is not null and not selesai;

-- ---------------------------------------------------------------------
-- 5. Log audit dan antrean email
-- ---------------------------------------------------------------------
create table audit_log (
  id       bigint generated always as identity primary key,
  waktu    timestamptz  not null default now(),
  user_id  bigint       references users(id) on delete set null,
  pengguna varchar(120) not null,
  aksi     varchar(60)  not null,
  rincian  varchar(300) not null default '',
  tiket    varchar(20)  not null default ''
);
create index audit_log_waktu on audit_log (waktu desc);
create index audit_log_tiket on audit_log (tiket) where tiket <> '';

create table outbox (
  id      bigint generated always as identity primary key,
  waktu   timestamptz  not null default now(),
  kepada  varchar(200) not null,
  subjek  varchar(200) not null,
  isi     text         not null,
  status  varchar(160) not null,
  tiket   varchar(20)  not null default ''
);
create index outbox_tiket on outbox (tiket);

-- ---------------------------------------------------------------------
-- 6. View untuk CRM, dashboard, dan laporan
-- ---------------------------------------------------------------------
create view v_prospek as
select i.nomor_tiket, i.nama_kontak, i.email, c.id as client_id, c.nama_instansi, c.jenis_instansi,
       k.nama as kategori, k.kelompok_skor, i.target_mulai, i.rentang_anggaran, i.keterangan, i.jadwal,
       i.sumber, i.dibuat_pada, l.id as lead_id, i.id as inquiry_id, l.pic_id, u.nama as pic_nama,
       l.skor, l.prioritas, l.tahapan, s.nama as tahapan_nama, l.batas_sla, l.respons_pertama, l.rincian_skor,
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
comment on view v_prospek is 'Satu baris per prospek dengan data inquiry, klien, PIC, dan status SLA.';

create view v_profil_klien as
select c.id, c.nama_instansi, c.jenis_instansi, count(i.id) as jumlah_inquiry,
       min(i.dibuat_pada) as inquiry_pertama, max(i.dibuat_pada) as inquiry_terakhir
from clients c left join inquiries i on i.client_id = c.id
group by c.id;

create view v_ringkasan_dashboard as
select count(*)                                             as total_prospek,
       count(*) filter (where tahapan = 0)                  as baru,
       count(*) filter (where tahapan = 4)                  as selesai,
       count(*) filter (where status_sla = 'Melewati SLA')  as melewati_sla,
       round(avg(extract(epoch from (respons_pertama - dibuat_pada)) / 3600)
             filter (where respons_pertama is not null)::numeric, 1) as rata_jam_respons
from v_prospek;
