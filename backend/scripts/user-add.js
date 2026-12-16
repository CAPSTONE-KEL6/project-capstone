'use strict';
// Pemakaian: npm run user:add -- "Nama" email@contoh.com pic|manajer|admin "password-minimal-10"
const bcrypt = require('bcryptjs');
const L = require('../lib');
const [nama, email, peran, pw] = process.argv.slice(2);
if (!nama || !email || !['admin', 'pic', 'manajer'].includes(peran) || !pw || pw.length < 10) {
  console.error('Pemakaian: npm run user:add -- "Nama" email peran(admin|pic|manajer) password(min 10 karakter)'); process.exit(1);
}
(async () => {
  await L.db.migrate();
  await L.db.query('insert into users(nama,email,password_hash,peran) values($1,$2,$3,$4)', [nama, email.toLowerCase(), bcrypt.hashSync(pw, 10), peran]);
  await L.audit('CLI', 'Pengguna ditambahkan', `${email} (${peran})`);
  console.log('Pengguna ditambahkan:', email);
  await L.db.pool.end();
})().catch((e) => { console.error('Gagal:', e.code === '23505' ? 'email sudah terdaftar' : e.message); process.exit(1); });
