-- Isi dokumen disimpan di database: sistem berkas Vercel hanya-baca dan tidak permanen.
alter table attachments add column isi bytea;

-- Supabase: tutup akses lewat Data API. Aplikasi terhubung sebagai pemilik tabel sehingga tidak terpengaruh.
do $$
declare t record; r text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on all tables in schema public from %I', r);
    end if;
  end loop;
end $$;
