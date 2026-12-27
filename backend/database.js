'use strict';
// Koneksi PostgreSQL, helper kueri, transaksi, dan migrasi skema.
const fs = require('fs');
const path = require('path');
const { Pool, types } = require('pg');

// Baca backend/.env bila ada (Node 22+). Variabel yang sudah diset di environment tidak ditimpa.
try { process.loadEnvFile(path.join(__dirname, '.env')); } catch {}

// bigint (count, id identity) dikembalikan sebagai number, bukan string
types.setTypeParser(20, (v) => (v === null ? null : Number(v)));
// numeric (bobot skor, jam SLA) dikembalikan sebagai number
types.setTypeParser(1700, (v) => (v === null ? null : Number(v)));

// Jam kerja SLA dihitung dalam WIB.
if (process.env.VERCEL) process.env.TZ = 'Asia/Jakarta';

const DATABASE_URL = process.env.DATABASE_URL || 'postgres://postgres@localhost:5432/ibb';
const isSupabase = /supabase\.(co|com)/.test(DATABASE_URL);
const wantsSsl = process.env.PGSSL === 'true'
  || process.env.PGSSL === '1'
  || /sslmode=(require|verify-ca|verify-full)/.test(DATABASE_URL)
  || isSupabase;
const rejectUnauthorized = process.env.PGSSL_STRICT ? process.env.PGSSL_STRICT !== 'false' : !isSupabase;
const pool = new Pool({
  connectionString: DATABASE_URL,
  max: Number(process.env.PG_POOL_MAX) || 10,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
  ssl: wantsSsl ? { rejectUnauthorized } : undefined,
});
pool.on('error', (e) => console.error('Koneksi PostgreSQL bermasalah:', e.message));

const isTransient = (e) => {
  const code = e && (e.code || (e.cause && e.cause.code));
  return code === 'ECONNRESET' || code === 'EPIPE' || code === 'ETIMEDOUT'
    || code === '57P01' || code === '57P02' || code === '57P03'
    || code === '08000' || code === '08003' || code === '08006';
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Semua helper menerima `c` opsional: klien transaksi. Tanpa `c`, memakai pool.
async function query(sql, params = [], c = pool) {
  for (let i = 0; ; i++) {
    try { return await c.query(sql, params); }
    catch (e) {
      if (c !== pool || !isTransient(e) || i >= 2) throw e;
      await sleep(100 * (i + 1));
    }
  }
}
const all = async (sql, params, c) => (await query(sql, params, c)).rows;
const one = async (sql, params, c) => (await query(sql, params, c)).rows[0] || null;

async function tx(fn) {
  for (let attempt = 0; ; attempt++) {
    const c = await pool.connect();
    let committed = false;
    try {
      await c.query('begin');
      const r = await fn(c);
      await c.query('commit');
      committed = true;
      return r;
    } catch (e) {
      await c.query('rollback').catch(() => {});
      if (!committed && attempt < 2 && isTransient(e)) { await sleep(100 * (attempt + 1)); continue; }
      throw e;
    } finally {
      c.release();
    }
  }
}

// ---------- migrasi: menjalankan db/migrations/*.sql yang belum pernah dijalankan ----------
const MIGRATIONS = path.join(__dirname, 'db', 'migrations');
async function migrate({ log = false } = {}) {
  const c = await pool.connect();
  try {
    await c.query('select pg_advisory_lock(727001)'); // satu proses migrasi pada satu waktu
    await c.query('create table if not exists schema_migrations(nama text primary key, dijalankan_pada timestamptz not null default now())');
    const done = new Set((await c.query('select nama from schema_migrations')).rows.map((r) => r.nama));
    if (!done.size && (await c.query("select to_regclass('public.users') is not null ada")).rows[0].ada) {
      // Tabel versi lama (port SQLite langsung, tanpa schema_migrations) tidak bisa dipakai ulang.
      throw new Error('Database ini sudah berisi tabel dari versi lama tanpa riwayat migrasi. '
        + 'Pakai database kosong: dropdb ibb && createdb ibb (data lama ikut terhapus), '
        + 'atau arahkan DATABASE_URL ke database baru.');
    }
    const files = fs.readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort();
    for (const f of files) {
      if (done.has(f)) continue;
      const sql = fs.readFileSync(path.join(MIGRATIONS, f), 'utf8');
      await c.query('begin');
      try {
        await c.query(sql);
        await c.query('insert into schema_migrations(nama) values($1)', [f]);
        await c.query('commit');
        if (log) console.log('  migrasi dijalankan:', f);
      } catch (e) {
        await c.query('rollback');
        throw new Error(`Migrasi ${f} gagal: ${e.message}`);
      }
    }
  } finally {
    await c.query('select pg_advisory_unlock(727001)').catch(() => {});
    c.release();
  }
}

module.exports = { pool, query, all, one, tx, migrate, DATABASE_URL };
