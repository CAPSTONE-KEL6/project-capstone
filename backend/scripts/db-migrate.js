'use strict';
// Menjalankan migrasi skema PostgreSQL (db/migrations/*.sql) yang belum pernah dijalankan.
// Pemakaian: npm run db:migrate   (memakai DATABASE_URL)
const db = require('../database');
(async () => {
  console.log('Migrasi ke', db.DATABASE_URL.replace(/:[^:@/]*@/, ':****@'));
  await db.migrate({ log: true });
  const r = await db.all('select nama, dijalankan_pada from schema_migrations order by nama');
  r.forEach((m) => console.log('  ✓', m.nama));
  await db.pool.end();
})().catch((e) => { console.error('Gagal:', e.message); process.exit(1); });
