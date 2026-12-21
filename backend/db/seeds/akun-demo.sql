-- =====================================================================
-- akun-demo.sql : membuat akun staf untuk percobaan (BUKAN untuk data asli)
--
-- Akun dummy memakai password tetap: adminibb123, manajeribb123, picibb123.
--   psql "$DATABASE_URL" -f db/seeds/akun-demo.sql
-- Hash dibuat dengan bcrypt (pgcrypto, cost 10) sehingga cocok dengan bcryptjs di server.
-- Sama seperti `npm run seed:demo`, tetapi tanpa prospek contoh.
-- =====================================================================
\set ON_ERROR_STOP on
create extension if not exists pgcrypto;

insert into users (nama, email, password_hash, peran) values
  ('Owner IBB',      'admin@gmail.com',   crypt('adminibb123',   gen_salt('bf', 10)), 'admin'),
  ('Manajer IBB',    'manajer@gmail.com', crypt('manajeribb123', gen_salt('bf', 10)), 'manajer'),
  ('PIC 1',          'pic@gmail.com',     crypt('picibb123',     gen_salt('bf', 10)), 'pic'),
  ('PIC 2',          'pic2@gmail.com',    crypt('picibb123',     gen_salt('bf', 10)), 'pic')
on conflict (email) do update set nama=excluded.nama, password_hash=excluded.password_hash, peran=excluded.peran, aktif=true;

select id, nama, email, peran from users order by id;
