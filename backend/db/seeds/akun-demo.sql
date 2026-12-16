-- =====================================================================
-- akun-demo.sql : membuat akun staf untuk percobaan (BUKAN untuk data asli)
--
-- Password TIDAK ditulis di file ini. Berikan lewat variabel psql:
--   psql "$DATABASE_URL" -v pw_owner='...' -v pw_manajer='...' -v pw_pic='...' -f db/seeds/akun-demo.sql
-- Hash dibuat dengan bcrypt (pgcrypto, cost 10) sehingga cocok dengan bcryptjs di server.
-- Atau pakai `npm run seed:demo`, yang membuat password acak dan mencetaknya.
-- =====================================================================
\set ON_ERROR_STOP on
create extension if not exists pgcrypto;

insert into users (nama, email, password_hash, peran) values
  ('Owner IBB',      'admin@indobuanaberkah.local',   crypt(:'pw_owner',   gen_salt('bf', 10)), 'admin'),
  ('Manajer Sales',  'manajer@indobuanaberkah.local', crypt(:'pw_manajer', gen_salt('bf', 10)), 'manajer'),
  ('Rina (PIC)',     'rina@indobuanaberkah.local',    crypt(:'pw_pic',     gen_salt('bf', 10)), 'pic'),
  ('Dimas (PIC)',    'dimas@indobuanaberkah.local',   crypt(:'pw_pic',     gen_salt('bf', 10)), 'pic')
on conflict (email) do nothing;

select id, nama, email, peran from users order by id;
