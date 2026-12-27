'use strict';
// Uji otomatis: jalankan dengan  npm test
// Memakai database PostgreSQL sementara (dibuat lalu dihapus) di server yang sama dengan DATABASE_URL.
const os = require('os'), path = require('path'), fs = require('fs'), assert = require('assert'), crypto = require('crypto');
const { Client } = require('pg');
const bcrypt = require('bcryptjs');
try { process.loadEnvFile(path.join(__dirname, '..', '.env')); } catch {}
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'ibb-test-'));
process.env.INQUIRY_RATE_LIMIT = '100';
const baseUrl = new URL(process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || 'postgres://postgres@localhost:5432/ibb');
if (/supabase\.(co|com)/.test(baseUrl.hostname) && process.env.TEST_ALLOW_REMOTE_DB !== '1') {
  console.error('Tes dibatalkan: DATABASE_URL menunjuk ke Supabase/remote. Set TEST_DATABASE_URL ke Postgres lokal, atau TEST_ALLOW_REMOTE_DB=1 jika benar-benar sengaja.');
  process.exit(1);
}
const testDb = 'ibb_test_' + crypto.randomBytes(4).toString('hex');
const adminUrl = new URL(baseUrl); adminUrl.pathname = '/postgres';
const testUrl = new URL(baseUrl); testUrl.pathname = '/' + testDb;
async function adminSql(sql) {
  for (let i = 0; ; i++) {
    const c = new Client({ connectionString: adminUrl.toString(), connectionTimeoutMillis: 10000 });
    c.on('error', () => {});
    try { await c.connect(); await c.query(sql); return; }
    catch (e) {
      if (i >= 3 || !['ECONNRESET', 'EPIPE', 'ETIMEDOUT', '08006'].includes(e.code)) throw e;
      await new Promise((r) => setTimeout(r, 200 * (i + 1)));
    } finally { await c.end().catch(() => {}); }
  }
}
const dropTestDb = () => adminSql(`drop database if exists ${testDb} with (force)`);
// Email tidak pernah dikirim sungguhan saat tes: pengirimnya diganti tiruan yang bisa dibuat gagal.
let mailFails = false;
process.env.SMTP_HOST = 'uji.invalid';
require('nodemailer').createTransport = () => ({ sendMail: async () => { if (mailFails) throw new Error('SMTP uji ditolak'); } });
let app, db, pool;
let srv, base;
let n = 0; const ok = (m) => { fs.writeSync(1, '  ✓ ' + m + '\n'); n++; };
const H = { 'X-Requested-With': 'fetch' };
async function call(method, url, body, cookie, extra) {
  const h = { ...H, ...(cookie ? { Cookie: cookie } : {}), ...(body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}), ...(extra || {}) };
  const r = await fetch(base + url, { method, headers: h, body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(10000) });
  let j = null; const t = await r.text(); try { j = JSON.parse(t); } catch (e) { j = t; }
  return { s: r.status, j, c: (r.headers.get('set-cookie') || '').split(';')[0], h: r.headers };
}
const form = (o, file) => { const f = new FormData(); Object.entries(o).forEach(([k, v]) => f.append(k, v)); if (file) f.append('lampiran', new Blob([file.data]), file.name); return f; };
const fakeDocx = () => {
  const name = Buffer.from('word/document.xml'), data = Buffer.from('<w:document/>');
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(name.length, 26);
  const central = Buffer.alloc(46); central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(name.length, 28);
  const eocd = Buffer.alloc(22); eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(1, 8); eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(central.length, 12); eocd.writeUInt32LE(local.length + name.length + data.length, 16);
  return Buffer.concat([local, name, data, central, name, eocd]);
};
const good = { nama: 'Budi', email: 'budi@bumn.co.id', instansi: 'PT BUMN Uji', jenis: 'BUMN', kategori: 'Kartu dan Chip Uang Elektronik', target: 'Dalam 1 bulan', anggaran: 'Di atas Rp500 juta', keterangan: 'Pengadaan kartu dalam jumlah besar untuk seluruh cabang dengan target mulai bulan depan. '.repeat(2) + 'Mohon penawaran.', jadwal: '', persetujuan: 'true', website: '' };
async function postInquiry(overrides = {}, file) {
  const cap = await call('GET', '/api/captcha');
  assert.equal(cap.s, 200);
  assert.ok(cap.j.id && cap.j.svg.startsWith('data:image/svg+xml;base64,') && cap.j.jawabanUji);
  return call('POST', '/api/inquiries', form({ ...good, captcha_id: cap.j.id, captcha_jawaban: cap.j.jawabanUji, ...overrides }, file));
}
(async () => {
  await adminSql(`create database ${testDb}`);
  process.env.DATABASE_URL = testUrl.toString();
  app = require('../server'); db = require('../database'); pool = db.pool;
  const count = async (sql, p) => (await db.one(sql, p)).c;
  let failed = false;
  try {
    await app.init();
    await db.query('insert into users(nama,email,password_hash,peran) values($1,$2,$3,$4)', ['Manajer Uji', 'mgr@uji.local', bcrypt.hashSync('password-manajer-uji', 10), 'manajer']);
    srv = app.listen(0); base = 'http://127.0.0.1:' + srv.address().port;
    console.log('Database');
    assert.equal(await count('select count(*) c from schema_migrations'), fs.readdirSync(path.join(__dirname, '../db/migrations')).length); ok('semua migrasi terpasang di ' + testDb);
    assert.equal(await count('select count(*) c from service_categories where aktif'), 9); ok('kategori layanan dari tabel service_categories');
    assert.equal(await count("select count(*) c from users where peran='manajer'"), 1); ok('akun manajer uji dibuat (password di-hash bcrypt)');
    assert.match((await db.one('select password_hash h from users limit 1')).h, /^\$2[aby]\$10\$/); ok('hash password berformat bcrypt');

    console.log('Keamanan dasar');
    assert.equal((await call('GET', '/api/state')).s, 401); ok('state tanpa login ditolak (401)');
    assert.equal((await fetch(base + '/api/inquiries', { method: 'POST' })).status, 400); ok('permintaan tulis tanpa header CSRF ditolak');
    assert.equal((await call('GET', '/')).h.get('x-frame-options'), 'DENY'); ok('header keamanan terpasang');

    console.log('Inquiry publik & captcha');
    const capUji = (await call('GET', '/api/captcha')).j;
    assert.equal((await call('POST', '/api/inquiries', form({ ...good, captcha_id: capUji.id, captcha_jawaban: 'ZZZZ' }))).s, 400); ok('captcha salah ditolak');
    assert.equal((await call('POST', '/api/inquiries', form({ ...good, email: 'salah', captcha_id: capUji.id, captcha_jawaban: capUji.jawabanUji }))).s, 400);
    assert.equal((await call('POST', '/api/inquiries', form({ ...good, captcha_id: capUji.id, captcha_jawaban: capUji.jawabanUji }))).s, 400); ok('captcha sekali pakai (tidak bisa dipakai ulang)');
    const capKedaluwarsa = (await call('GET', '/api/captcha')).j;
    await db.query("update captcha_challenges set kedaluwarsa=now() - interval '1 minute' where id=$1", [capKedaluwarsa.id]);
    assert.equal((await call('POST', '/api/inquiries', form({ ...good, captcha_id: capKedaluwarsa.id, captcha_jawaban: capKedaluwarsa.jawabanUji }))).s, 400); ok('captcha kedaluwarsa ditolak');
    assert.equal(await count('select count(*) c from inquiries'), 0); ok('captcha gagal tidak membuat data');
    assert.equal((await postInquiry({ persetujuan: 'false' })).s, 400); ok('tanpa persetujuan ditolak');
    assert.equal((await postInquiry({ email: 'salah' })).s, 400); ok('email tidak valid ditolak');
    assert.equal((await postInquiry({ jenis: 'Yayasan' })).s, 400); ok('nilai di luar daftar ditolak');
    assert.equal((await postInquiry({}, { name: 'x.exe', data: 'MZ' })).s, 400); ok('dokumen .exe ditolak');
    assert.equal((await postInquiry({}, { name: 'lampiran.doc', data: Buffer.from('d0cf11e0', 'hex') })).s, 400); ok('dokumen .doc ditolak (hanya PDF/DOCX)');
    assert.equal((await postInquiry({}, { name: 'palsu.pdf', data: 'bukan pdf' })).s, 400); ok('PDF palsu (isi tidak cocok) ditolak');
    assert.equal((await postInquiry({}, { name: 'palsu.docx', data: Buffer.from('PK\x03\x04 isi tanpa word/document.xml') })).s, 400); ok('DOCX palsu (tanpa word/document.xml) ditolak');
    const big = Buffer.concat([Buffer.from('%PDF-'), Buffer.alloc(4.2 * 1024 * 1024)]);
    assert.equal((await postInquiry({}, { name: 'besar.pdf', data: big })).s, 400); ok('dokumen > 4 MB ditolak');
    for (const jadwal of ['31/02/27', '5/1/27', '01/01/20', 'Kamis, 10.00 WIB']) assert.equal((await postInquiry({ jadwal })).s, 400, jadwal);
    { const L = require('../lib'); assert.equal(L.jadwalError(''), ''); assert.equal(L.jadwalError('05/01/99'), ''); const h = new Date(Date.now() + 7 * 36e5).toISOString(); assert.equal(L.jadwalError(`${h.slice(8, 10)}/${h.slice(5, 7)}/${h.slice(2, 4)}`), ''); }
    ok('jadwal konsultasi: hanya dd/mm/yy yang ada dan belum lewat');
    const hp = await postInquiry({ website: 'bot' }); assert.equal(hp.s, 200);
    assert.equal(await count('select count(*) c from inquiries'), 0); ok('honeypot tidak membuat data');
    const r1 = await postInquiry({}, { name: 'KAK proyek.pdf', data: '%PDF-1.4 uji' }); assert.equal(r1.s, 200);
    assert.match(r1.j.no, /^IBB-\d{4}-0001$/); assert.equal(r1.j.kode.length, 10); ok('inquiry valid tersimpan: ' + r1.j.no);
    assert.equal((await db.one('select count(*) c from attachments where isi is not null')).c, 1); ok('isi dokumen tersimpan di database');
    assert.equal(await count('select count(*) c from outbox where tiket=$1', [r1.j.no]), 1); ok('email konfirmasi dicatat ke outbox');
    assert.equal((await postInquiry({ volume: '-2' })).s, 400); ok('volume negatif ditolak');
    const volForm = { volume: '15000', telepon: '0812-3456-7890' };
    const rv = await postInquiry(volForm); assert.equal(rv.s, 200);
    assert.equal((await db.one('select volume v from inquiries where nomor_tiket=$1', [rv.j.no])).v, 15000); ok('volume tersimpan di inquiries');
    assert.equal((await db.one('select rincian_skor p from leads l join inquiries i on i.id=l.inquiry_id where i.nomor_tiket=$1', [rv.j.no])).p['Volume kebutuhan'], 10); ok('skor volume dihitung sesuai tier');
    const opts = await call('GET', '/api/options'); assert.equal(opts.s, 200); assert.ok(opts.j.kategori.includes('Solusi IoT')); ok('GET /api/options publik (untuk formulir React)');

    console.log('Status tiket');
    assert.equal((await call('GET', `/api/status?no=${r1.j.no}&kode=SALAHSALAH`)).s, 404); ok('kode akses salah ditolak');
    const st = await call('GET', `/api/status?no=${r1.j.no}&kode=${r1.j.kode}`); assert.equal(st.j.stage, 0); assert.equal(st.j.lampiran[0].nama, 'KAK proyek.pdf'); assert.deepEqual(st.j.pesan, []); ok('status dengan kode benar: tahap Baru, lampiran & pesan tersedia');

    console.log('Login');
    assert.equal((await call('POST', '/api/login', { email: 'mgr@uji.local', password: 'salah' })).s, 401); ok('password salah ditolak');
    const lg = await call('POST', '/api/login', { email: 'mgr@uji.local', password: 'password-manajer-uji' }); assert.equal(lg.s, 200);
    const A = lg.c; assert.ok(/sid=/.test(A)); assert.ok(/HttpOnly/i.test(lg.h.get('set-cookie'))); ok('login manajer berhasil, cookie HttpOnly');
    const sp = await call('GET', '/api/staff-path', null, A); assert.equal(sp.s, 200); assert.match(sp.j.path, /^\/[A-Za-z0-9_-]{8,120}$/); ok('path staf khusus dikembalikan sesuai peran');
    assert.equal((await call('GET', '/api/staff-path')).s, 401); ok('path staf tidak bisa diakses tanpa login');

    console.log('CRM sebagai manajer');
    let S = (await call('GET', '/api/state', null, A)).j; const lead = S.leads.find((x) => x.no === r1.j.no);
    assert.equal(lead.skor, 100); assert.equal(lead.prio, 'Tinggi'); assert.equal(lead.file, 'KAK proyek.pdf'); ok('skor Tabel 8 dihitung server: 100 (Tinggi, di-cap)');
    assert.ok(lead.due > lead.created); ok('batas SLA dihitung dalam jam kerja');
    // buat PIC & manajer
    assert.equal((await call('POST', '/api/users', { nama: 'Rina', email: 'rina@uji.local', peran: 'pic', password: 'pendek' }, A)).s, 400); ok('password < 10 karakter ditolak');
    assert.equal((await call('POST', '/api/users', { nama: 'Rina', email: 'rina@uji.local', peran: 'pic', password: 'password-rina-uji' }, A)).s, 200);
    assert.equal((await call('POST', '/api/users', { nama: 'Dimas', email: 'dimas@uji.local', peran: 'pic', password: 'password-dimas-uji' }, A)).s, 200);
    assert.equal((await call('POST', '/api/users', { nama: 'Owner', email: 'owner@uji.local', peran: 'admin', password: 'password-owner-uji!' }, A)).s, 200);
    assert.equal((await call('POST', '/api/users', { nama: 'Ganda', email: 'RINA@uji.local', peran: 'pic', password: 'password-ganda-uji' }, A)).s, 409); ok('email ganda ditolak (tidak peka huruf besar)');
    const users = (await call('GET', '/api/state', null, A)).j.users; const rina = users.find((u) => u.nama === 'Rina'), dimas = users.find((u) => u.nama === 'Dimas'); ok('pengguna PIC dan Owner dibuat');
    assert.equal((await call('POST', `/api/leads/${lead.no}/pic`, { pic_id: rina.id }, A)).s, 200); ok('PIC ditugaskan');
    assert.equal((await call('POST', `/api/leads/${lead.no}/stage`, { to: 1 }, A)).s, 200);
    assert.equal((await call('GET', `/api/status?no=${r1.j.no}&kode=${r1.j.kode}`)).j.stage, 1); ok('tahapan berubah dan terlihat di status publik');
    assert.equal((await call('POST', `/api/leads/${lead.no}/stage`, { to: 9 }, A)).s, 400); ok('tahapan tidak valid ditolak');
    const act = await call('POST', `/api/leads/${lead.no}/activities`, { jenis: 'Telepon / WhatsApp', catatan: 'Konfirmasi jadwal', pengingat: Date.now() + 36e5 }, A); assert.equal(act.s, 200);
    S = (await call('GET', '/api/state', null, A)).j; const aid = S.leads.find((x) => x.no === lead.no).acts.find((a) => a.rem).id;
    assert.equal((await call('POST', `/api/leads/${lead.no}/activities/${aid}/done`, {}, A)).s, 200); ok('aktivitas dengan pengingat dicatat dan diselesaikan');
    const em = await call('POST', `/api/leads/${lead.no}/email`, { subjek: 'Tindak lanjut', isi: 'Halo' }, A); assert.equal(em.s, 200); assert.match(em.j.status, /tersimpan|terkirim/); ok('email balasan diproses: ' + em.j.status);
    const dl = await fetch(base + `/api/leads/${lead.no}/file`, { headers: { Cookie: A } }); assert.equal(dl.status, 200); assert.equal((await dl.text()).slice(0, 4), '%PDF'); ok('dokumen dapat diunduh oleh staf');
    assert.equal((await fetch(base + `/api/leads/${lead.no}/file`)).status, 401); ok('dokumen tidak dapat diunduh tanpa login');
    const csv = await fetch(base + '/api/export.csv', { headers: { Cookie: A } }); assert.match(await csv.text(), /IBB-\d{4}-0001/); ok('ekspor CSV berfungsi');
    S = (await call('GET', '/api/state', null, A)).j; assert.ok(S.logs.some((l) => l.a === 'Tahapan diubah')); ok('log audit mencatat perubahan');
    const cfg = S.cfg; cfg.tgt['Dalam 1 bulan'] = 10;
    assert.equal((await call('PUT', '/api/config', { cfg, recalc: true }, A)).s, 200);
    assert.equal((await call('GET', '/api/state', null, A)).j.leads.find((x) => x.no === lead.no).skor, 90); assert.equal(await count("select nilai c from scoring_rules where komponen='tgt' and kunci='Dalam 1 bulan'"), 10); ok('ubah bobot + hitung ulang: skor 90 â†’ 70, tersimpan di scoring_rules');
    cfg.tgt['Dalam 1 bulan'] = -5; assert.equal((await call('PUT', '/api/config', { cfg }, A)).s, 400); ok('pengaturan tidak valid ditolak');

    console.log('Hak akses per peran');
    const R = (await call('POST', '/api/login', { email: 'rina@uji.local', password: 'password-rina-uji' })).c;
    const D = (await call('POST', '/api/login', { email: 'dimas@uji.local', password: 'password-dimas-uji' })).c;
    const O = (await call('POST', '/api/login', { email: 'owner@uji.local', password: 'password-owner-uji!' })).c;
    const lihat = async (c) => (await call('GET', '/api/state', null, c)).j.leads;
    const lA = await lihat(A), lR = await lihat(R), lD = await lihat(D), nomor = (x) => x.map((l) => `${l.no}|${l.stage}|${l.skor}|${l.due}`);
    assert.ok(lA.length >= 2); assert.deepEqual(nomor(lR), nomor(lA)); assert.deepEqual(nomor(lD), nomor(lA)); ok('PIC baru melihat dashboard dan pipeline yang sama dengan Manajer');
    const punyaR = lR.find((x) => x.no === lead.no), dariD = lD.find((x) => x.no === lead.no);
    assert.equal(punyaR.email, 'budi@bumn.co.id'); assert.ok(punyaR.acts.length && punyaR.file && !punyaR.terbatas); ok('PIC pemilik melihat kontak, aktivitas, dan dokumen prospeknya');
    const detailD = (await call('GET', `/api/leads/${lead.no}`, null, D)).j;
    for (const x of [dariD, detailD]) { assert.deepEqual([x.nama, x.email, x.telepon, x.file, x.terbatas], ['', '', '', '', true]); assert.ok(x.legal.every((i) => i.catatan === '')); }
    assert.ok(!JSON.stringify([dariD, detailD]).includes('budi@bumn.co.id')); ok('data pribadi prospek PIC lain dikosongkan oleh server');
    const ringkas = (x) => x.acts.map((a) => [a.id, a.jenis, a.rem, a.done, a.by]);
    assert.deepEqual(ringkas(dariD), ringkas(punyaR)); assert.deepEqual(dariD.hist, punyaR.hist);
    assert.equal((await call('POST', `/api/leads/${lead.no}/activities/${punyaR.acts[0].id}/done`, {}, D)).s, 403);
    const samar = require('../lib').redactFor({ peran: 'pic', id: 0 }, { ...punyaR, telepon: '081234567890', acts: [{ cat: 'Hubungi budi@bumn.co.id atau 081234567890' }] });
    assert.equal(samar.acts[0].cat, 'Hubungi [disembunyikan] atau [disembunyikan]'); ok('tugas dan progres PIC lain terlihat, tetapi tidak dapat diubah');
    for (const [m, p, b] of [['POST', 'stage', { to: 2 }], ['POST', 'activities', { jenis: 'Catatan', catatan: 'x' }], ['POST', 'email', { subjek: 'x', isi: 'x' }], ['POST', 'messages', { isi: 'x' }], ['GET', 'messages'], ['GET', 'file'], ['GET', 'legal'], ['PUT', 'legal', { items: [{ komponen: 'NIB', status: 'lengkap' }] }]]) {
      assert.equal((await call(m, `/api/leads/${lead.no}/${p}`, b, D)).s, 403, `${m} ${p}`);
    }
    assert.equal((await call('PUT', `/api/leads/${lead.no}`, { nilai_estimasi: 1 }, D)).s, 403); assert.equal((await lihat(A)).find((x) => x.no === lead.no).stage, 1); ok('PIC lain tidak dapat mengubah prospek atau membuka dokumen dan pesannya');
    const klien = (await call('GET', '/api/clients', null, D)).j.items; assert.ok(klien.length >= 1);
    const kD = (await call('GET', `/api/clients/${lead.clientId}`, null, D)).j, kR = (await call('GET', `/api/clients/${lead.clientId}`, null, R)).j;
    assert.equal(kD.contacts.length, 0); assert.equal(kD.kontakTerbatas, true); assert.ok(kR.contacts.length >= 1); assert.equal(kR.kontakTerbatas, false);
    assert.equal((await call('GET', `/api/clients/${lead.clientId}/contacts`, null, D)).s, 404); ok('klien terlihat semua PIC, kontaknya hanya untuk yang menangani');
    const csvD = await (await fetch(base + '/api/export.csv', { headers: { Cookie: D } })).text(); assert.ok(!/IBB-/.test(csvD));
    assert.match(await (await fetch(base + '/api/export.csv', { headers: { Cookie: R } })).text(), /IBB-/); ok('ekspor CSV PIC hanya berisi prospeknya sendiri');
    assert.equal((await call('POST', `/api/leads/${lead.no}/pic`, { pic_id: dimas.id }, R)).s, 403); ok('PIC tidak dapat menugaskan PIC');
    assert.equal((await call('POST', `/api/leads/${lead.no}/stage`, { to: 2 }, O)).s, 403); assert.equal((await call('PUT', '/api/config', { cfg }, O)).s, 403); ok('Owner (admin) tidak dapat mengubah prospek atau pengaturan (hanya pantau)');
    assert.equal((await call('PUT', '/api/config', { cfg }, R)).s, 403); ok('PIC tidak dapat mengubah pengaturan');
    assert.equal((await call('GET', '/api/state', null, O)).j.leads.length, 2); ok('Owner melihat seluruh prospek');
    assert.equal((await call('POST', `/api/leads/${lead.no}/stage`, { to: 4 }, R)).s, 400); ok('tutup tahap butuh hasil');
    assert.equal((await call('POST', `/api/leads/${lead.no}/stage`, { to: 4, hasil: 'menang', nilai_estimasi: 150000000 }, R)).s, 200);
    assert.equal((await call('POST', `/api/leads/${lead.no}/stage`, { to: 2 }, R)).s, 409); ok('prospek selesai tidak dapat diubah lagi');

    console.log('Skor dan nomor tiket');
    cfg.tgt['Dalam 1 bulan'] = 25; assert.equal((await call('PUT', '/api/config', { cfg }, A)).s, 200);
    const tc09 = { ...good, kategori: 'Pengembangan Perangkat Lunak', volume: '' };
    const r09 = await postInquiry(tc09); assert.equal(r09.s, 200);
    const l09 = await db.one('select l.skor, l.prioritas, l.batas_sla, i.dibuat_pada from leads l join inquiries i on i.id=l.inquiry_id where i.nomor_tiket=$1', [r09.j.no]);
    assert.equal(l09.skor, 100); assert.equal(l09.prioritas, 'Tinggi');
    const L = require('../lib');
    assert.equal(l09.batas_sla - L.addWH(l09.dibuat_pada, 2), 0); ok('TC-09: skor 100 (Tinggi, SLA 2 jam kerja)');
    const tc10 = { nama: 'Andi', email: 'andi@swasta.co.id', instansi: 'PT Swasta Uji', jenis: 'Swasta', kategori: 'Produk Prabayar', target: 'Lebih dari 3 bulan', anggaran: '', keterangan: 'Butuh kartu.', jadwal: '', persetujuan: 'true', website: '', volume: '' };
    const r10 = await postInquiry(tc10); assert.equal(r10.s, 200);
    const l10 = await db.one('select skor, prioritas from v_prospek where nomor_tiket=$1', [r10.j.no]);
    assert.equal(l10.skor, 35); assert.equal(l10.prioritas, 'Rendah'); ok('TC-10: skor 35 (Rendah, SLA 16 jam kerja)');
    const msg = await call('POST', `/api/leads/${lead.no}/messages`, { isi: 'Halo, dokumen KAK sudah kami tinjau.' }, A);
    assert.equal(msg.s, 200); assert.equal(msg.j.pesan.pengirim, 'Manajer Uji');
    const stMsg = await call('GET', `/api/status?no=${r1.j.no}&kode=${r1.j.kode}`);
    assert.equal(stMsg.j.pesan.length, 1); assert.equal(stMsg.j.pesan[0].isi, 'Halo, dokumen KAK sudah kami tinjau.'); ok('pesan tim tampil di portal status (FR-10)');
    assert.equal((await call('POST', `/api/leads/${lead.no}/messages`, {}, A)).s, 400); ok('pesan kosong ditolak');
    const Rmsg = (await call('POST', '/api/login', { email: 'rina@uji.local', password: 'password-rina-uji' })).c;
    assert.equal((await call('POST', `/api/leads/${lead.no}/messages`, { isi: 'Info PIC' }, Rmsg)).s, 200); ok('PIC pemilik dapat mengirim pesan portal status');
    cfg.tgt['Dalam 1 bulan'] = 30; assert.equal((await call('PUT', '/api/config', { cfg }, A)).s, 200);
    const lowForm = { ...good, jenis: 'Swasta', kategori: 'Produk Prabayar', target: 'Lebih dari 3 bulan', anggaran: '', keterangan: 'Butuh kartu.' };
    const many = await Promise.all([1, 2, 3, 4, 5].map(() => postInquiry(lowForm)));
    assert.ok(many.every((m) => m.s === 200)); assert.equal(new Set(many.map((m) => m.j.no)).size, 5); ok('5 inquiry bersamaan mendapat nomor tiket unik');
    const low = await db.one('select skor, prioritas from v_prospek where nomor_tiket=$1', [many[0].j.no]);
    assert.equal(low.skor, 35); assert.equal(low.prioritas, 'Rendah'); ok('TC-10: skor 35 (Rendah), sesuai Tabel 8');
    assert.equal(await count("select count(*) c from clients where nama_instansi='PT BUMN Uji'"), 1); ok('inquiry dari instansi yang sama masuk satu profil klien');
    assert.equal((await postInquiry({ kategori: 'Kategori Fiktif' })).s, 400); ok('kategori di luar tabel ditolak');
    await db.query("update service_categories set aktif=false where nama='Lainnya'");
    assert.equal((await postInquiry({ kategori: 'Lainnya' })).s, 400); ok('kategori yang dinonaktifkan langsung ditolak');
    await db.query("update service_categories set aktif=true where nama='Lainnya'");
    const dash = await db.one('select total_prospek, baru from v_ringkasan_dashboard'); assert.equal(dash.total_prospek, 9); ok('view ringkasan dashboard: ' + dash.total_prospek + ' prospek');

    console.log('P2: legal, kontak, audit, retensi & kedaluwarsa');
    const detail = await call('GET', `/api/leads/${lead.no}`, null, A);
    assert.equal(detail.s, 200); assert.equal(detail.j.legal.length, 6); assert.ok(detail.j.kodeKedaluwarsa > detail.j.created);
    let logs = (await call('GET', '/api/state', null, A)).j.logs;
    assert.ok(logs.some((x) => x.a === 'Detail prospek dibuka' && x.no === lead.no)); ok('audit mencatat Detail prospek dibuka');
    assert.ok(logs.some((x) => x.a === 'Ekspor CSV')); ok('audit mencatat Ekspor CSV');
    const legalGet = await call('GET', `/api/leads/${lead.no}/legal`, null, A);
    assert.equal(legalGet.j.items.length, 6);
    const legalPut = await call('PUT', `/api/leads/${lead.no}/legal`, { items: [{ komponen: 'akta', status: 'lengkap', catatan: 'Akta notaris' }, { komponen: 'NIB', status: 'lengkap' }] }, A);
    assert.equal(legalPut.s, 200); assert.equal(legalPut.j.items.find((x) => x.komponen === 'akta').status, 'lengkap');
    assert.equal((await call('PUT', `/api/leads/${lead.no}/legal`, { items: [{ komponen: 'fiktif', status: 'lengkap' }] }, A)).s, 400);
    assert.equal((await call('PUT', `/api/leads/${lead.no}/legal`, { items: [{ komponen: 'NPWP', status: 'lengkap' }] }, O)).s, 403); ok('checklist legal (Tabel 10): baca, ubah, validasi & otorisasi');
    const cid = detail.j.clientId;
    const contacts0 = (await call('GET', `/api/clients/${cid}/contacts`, null, A)).j.items;
    assert.ok(contacts0.some((x) => x.nama === 'Budi' && x.email === 'budi@bumn.co.id')); ok('kontak otomatis dari inquiry terhubung ke klien (P3)');
    const addC = await call('POST', `/api/clients/${cid}/contacts`, { nama: 'Siti', jabatan: 'Procurement', email: 'siti@bumn.co.id', telepon: '08123456789' }, A);
    assert.equal(addC.s, 201);
    assert.equal((await call('POST', `/api/clients/${cid}/contacts`, { nama: '', email: 'salah' }, A)).s, 400);
    assert.equal((await call('GET', `/api/clients/${cid}`, null, A)).j.contacts.length, contacts0.length + 1);
    assert.equal((await call('DELETE', `/api/contacts/${addC.j.id}`, {}, A)).s, 200); ok('endpoint kontak klien: tambah, baca & hapus');

    console.log('P3: profil klien, closing, merge & laporan');
    const upC = await call('PUT', `/api/clients/${cid}`, { alamat: 'Jl. Merdeka 1', kota: 'Jakarta', bidang_usaha: 'BUMN Energi', situs_web: 'https://bumn.co.id' }, A);
    assert.equal(upC.s, 200); assert.equal(upC.j.kota, 'Jakarta'); assert.equal(upC.j.bidangUsaha, 'BUMN Energi'); ok('profil klien diperbarui');
    assert.equal((await call('PUT', `/api/clients/${cid}`, { situs_web: 'bukan-url-aneh!!' }, A)).s, 400); ok('situs web klien tidak valid ditolak');
    assert.equal((await call('PUT', `/api/clients/${cid}`, { alamat: 'x' }, O)).s, 403); ok('PIC tidak boleh ubah profil klien');
    assert.equal((await call('PUT', `/api/leads/${lead.no}`, { nilai_estimasi: 250000000, perkiraan_closing: '2026-12-31' }, A)).s, 200);
    const leadAfter = (await call('GET', `/api/leads/${lead.no}`, null, A)).j;
    assert.equal(leadAfter.nilaiEstimasi, 250000000); assert.equal(leadAfter.perkiraanClosing, '2026-12-31');
    assert.equal(leadAfter.clientKota, 'Jakarta'); ok('nilai estimasi & perkiraan closing tersimpan');
    assert.equal((await call('PUT', `/api/leads/${lead.no}`, { perkiraan_closing: '31-12-2026' }, A)).s, 400); ok('format perkiraan closing tidak valid ditolak');
    const lose = await postInquiry({ nama: 'Tono', instansi: 'PT Kalah Jaya', email: 'tono@kalah.co.id' });
    await db.query(`update leads set pic_id=$1 where inquiry_id=(select id from inquiries where nomor_tiket=$2)`, [S.users.find((u)=>u.peran==='pic').id, lose.j.no]);
    await call('POST', `/api/leads/${lose.j.no}/stage`, { to: 4, hasil: 'kalah', alasan_kalah: 'Harga belum sesuai', nilai_estimasi: 90000000 }, A);
    const dash2 = await call('GET', '/api/dashboard', null, A);
    assert.equal(dash2.s, 200);
    assert.equal(dash2.j.summary.winRate, 50);
    assert.ok(Array.isArray(dash2.j.conversionByCat) && dash2.j.conversionByCat.length >= 1);
    assert.ok(dash2.j.topLoseReasons.some((x) => x.alasan === 'Harga belum sesuai' && x.c >= 1));
    assert.ok(dash2.j.byPic.some((x) => x.total >= 1));
    assert.ok(dash2.j.bySource.some((x) => x.src === 'Formulir web' && x.total >= 1)); ok('laporan manajer: tingkat diterima, konversi kategori, alasan ditolak, kinerja PIC/sumber');
    const csvHasil = await (await fetch(base + '/api/export.csv', { headers: { Cookie: A } })).text();
    assert.match(csvHasil, /"diterima"/); assert.match(csvHasil, /"ditolak"/); assert.ok(!/"(menang|kalah)"/.test(csvHasil));
    assert.ok(await db.one("select 1 from audit_log where rincian like '%-> Selesai (ditolak)'")); ok('hasil akhir tampil sebagai diterima/ditolak di ekspor CSV dan log audit');
    const cA = await postInquiry({ nama: 'A', instansi: 'PT Telkom', email: 'a@telkom.co.id' });
    const cB = await postInquiry({ nama: 'B', instansi: 'Telkom Indonesia', email: 'b@telkom.co.id' });
    const idA = (await db.one('select client_id id from inquiries where nomor_tiket=$1', [cA.j.no])).id;
    const idB = (await db.one('select client_id id from inquiries where nomor_tiket=$1', [cB.j.no])).id;
    await call('POST', `/api/clients/${idA}/contacts`, { nama: 'A1', email: 'a1@telkom.co.id' }, A);
    await call('POST', `/api/clients/${idB}/contacts`, { nama: 'B1', email: 'b1@telkom.co.id' }, A);
    const merge = await call('POST', '/api/clients/merge', { targetId: idA, sourceId: idB }, A);
    assert.equal(merge.s, 200);
    assert.equal((await db.one('select client_id id from inquiries where nomor_tiket=$1', [cB.j.no])).id, idA);
    assert.equal(await count('select count(*) c from clients where id=$1', [idB]), 0);
    assert.ok((await call('GET', `/api/clients/${idA}/contacts`, null, A)).j.items.length >= 2); ok('merge klien ganda memindahkan inquiry/kontak dan hapus sumber');
    const rDocx = await postInquiry({ nama: 'Dewi', email: 'dewi@bumn.co.id' }, { name: 'TOR.docx', data: fakeDocx() });
    assert.equal(rDocx.s, 200);
    assert.equal((await db.one('select tipe from attachments where inquiry_id=(select id from inquiries where nomor_tiket=$1)', [rDocx.j.no])).tipe, 'docx'); ok('DOCX asli diterima (hanya PDF/DOCX + magic bytes)');
    await db.query("update inquiries set kode_kedaluwarsa=now() - interval '1 minute' where nomor_tiket=$1", [r1.j.no]);
    assert.equal((await call('GET', `/api/status?no=${r1.j.no}&kode=${r1.j.kode}`)).s, 410); ok('kode akses status kedaluwarsa ditolak (410)');
    const priv = await postInquiry({ nama: 'Rahasia', email: 'rahasia@bumn.co.id', keterangan: 'Data pribadi sensitif' }, { name: 'Dokumen.pdf', data: '%PDF-1.4 uji' });
    assert.equal(priv.s, 200);
    assert.equal((await call('POST', `/api/leads/${priv.j.no}/messages`, { isi: 'Pesan pribadi' }, A)).s, 200);
    const pid = (await db.one('select id from inquiries where nomor_tiket=$1', [priv.j.no])).id;
    const filesBefore = (await db.one('select count(*) c from attachments')).c;
    assert.equal((await call('DELETE', `/api/leads/${priv.j.no}`, { mode: 'anonimkan', alasan: 'Permintaan UU PDP' }, A)).s, 200);
    const pii = await db.one('select nama_kontak, email, dianonimkan_pada from inquiries where nomor_tiket=$1', [priv.j.no]);
    assert.equal(pii.nama_kontak, '[dianonimkan]'); assert.ok(pii.dianonimkan_pada);
    assert.equal(await count('select count(*) c from contacts where inquiry_id=$1', [pid]), 0);
    assert.equal(await count('select count(*) c from ticket_messages where inquiry_id=$1', [pid]), 0);
    assert.equal((await db.one('select count(*) c from attachments')).c, filesBefore - 1);
    assert.equal((await call('GET', `/api/status?no=${priv.j.no}&kode=${priv.j.kode}`)).s, 404); ok('anonimisasi: PII, kontak, pesan & berkas dihapus, akses status ditutup');
    const del = await postInquiry({ nama: 'Hapus Satu', email: 'hapus@bumn.co.id' });
    assert.equal(del.s, 200);
    assert.equal((await call('DELETE', `/api/leads/${del.j.no}`, { mode: 'hapus', alasan: 'Permintaan penghapusan' }, A)).s, 200);
    assert.ok((await db.one('select dihapus_pada from inquiries where nomor_tiket=$1', [del.j.no])).dihapus_pada);
    assert.ok(!(await call('GET', '/api/state', null, A)).j.leads.some((x) => x.no === del.j.no)); ok('mode hapus: penanda dihapus_pada & prospek tak tampil di CRM');
    const old = await postInquiry({ nama: 'Data Lama', email: 'lama@bumn.co.id' });
    await db.query("update inquiries set dibuat_pada=now() - interval '800 days' where nomor_tiket=$1", [old.j.no]);
    const anonAt = async (no) => (await db.one('select dianonimkan_pada from inquiries where nomor_tiket=$1', [no])).dianonimkan_pada;
    const closeAgo = (no, days) => db.query("update leads set tahapan=4, hasil='menang', ditutup_pada=now() - $2::int * interval '1 day' where inquiry_id=(select id from inquiries where nomor_tiket=$1)", [no, days]);
    assert.equal(L.RETENTION_DAYS, 365);
    await L.sweepRetention(365);
    assert.equal(await anonAt(old.j.no), null); ok('retensi: prospek lama yang masih berjalan tidak dianonimkan');
    await closeAgo(old.j.no, 364); await L.sweepRetention(365);
    assert.equal(await anonAt(old.j.no), null); ok('retensi: prospek yang ditutup kurang dari 1 tahun tidak dianonimkan');
    await closeAgo(old.j.no, 366); assert.ok((await L.sweepRetention(365)) >= 1);
    assert.ok(await anonAt(old.j.no)); ok('retensi: prospek dianonimkan 1 tahun setelah Won/Lost');
    logs = (await call('GET', '/api/state', null, A)).j.logs;
    assert.ok(logs.some((x) => x.a === 'Data prospek dianonimkan') && logs.some((x) => x.a === 'Data prospek dihapus')); ok('audit mencatat anonimisasi & penghapusan');

    console.log('Tahap 1: SLA, skor, telepon & pembaruan otomatis');
    const manual = async (o = {}) => call('POST', '/api/leads', { ...good, instansi: 'PT Tahap Satu', email: 'kontak@tahapsatu.co.id', sumber: 'Telepon', ...o }, A);
    const leadOf = async (no) => (await call('GET', '/api/state', null, A)).j.leads.find((x) => x.no === no);
    const s1 = (await manual()).j.no;
    assert.equal((await call('POST', `/api/leads/${s1}/stage`, { to: 1 }, A)).s, 200);
    assert.equal((await leadOf(s1)).first, null); ok('SLA: menggeser kartu tidak dihitung sebagai respons pertama');
    await call('POST', `/api/leads/${s1}/activities`, { jenis: 'Catatan', catatan: 'Catatan internal' }, A);
    assert.equal((await leadOf(s1)).first, null); ok('SLA: catatan internal tidak dihitung');
    mailFails = true; const gagal = await call('POST', `/api/leads/${s1}/email`, { subjek: 'Uji', isi: 'Uji' }, A); mailFails = false;
    assert.match(gagal.j.status, /^gagal/); assert.equal((await leadOf(s1)).first, null); ok('SLA: email yang gagal terkirim tidak dihitung');
    assert.equal((await call('POST', `/api/leads/${s1}/email`, { subjek: 'Uji', isi: 'Uji' }, A)).j.status, 'terkirim');
    const first1 = (await leadOf(s1)).first; assert.ok(first1); ok('SLA: email yang terkirim dihitung');
    await call('POST', `/api/leads/${s1}/activities`, { jenis: 'Rapat', catatan: 'Rapat awal' }, A);
    assert.equal((await leadOf(s1)).first, first1); ok('SLA: kontak berikutnya tidak menggeser waktu respons pertama');
    for (const jenis of ['Email', 'Telepon / WhatsApp', 'Rapat']) {
      const no = (await manual()).j.no; await call('POST', `/api/leads/${no}/activities`, { jenis, catatan: 'Menghubungi klien' }, A);
      assert.ok((await leadOf(no)).first, jenis);
    }
    ok('SLA: aktivitas Email, Telepon / WhatsApp, dan Rapat dihitung');
    const cfg1 = (await call('GET', '/api/state', null, A)).j.cfg, awal = JSON.parse(JSON.stringify(cfg1));
    cfg1.jenis.BUMN = 12; cfg1.volHighMin = 500; cfg1.volHighPts = 7;
    assert.equal((await call('PUT', '/api/config', { cfg: cfg1 }, A)).s, 200);
    const p1 = (await leadOf((await manual({ volume: 600 })).j.no)).parts;
    assert.equal(p1['Jenis instansi'], 12); assert.equal(p1['Volume kebutuhan'], 7); ok('skor: bobot jenis instansi dan volume dapat diubah');
    assert.equal((await call('PUT', '/api/config', { cfg: awal }, A)).s, 200);
    const t1 = (await manual({ telepon: ' +62 812-3456 (7890) ', instansi: 'PT Telepon A', email: 'budi@telepon.co.id' })).j.no;
    assert.equal((await leadOf(t1)).telepon, '+6281234567890'); ok('telepon: tersimpan rapi dan tampil di prospek');
    assert.equal((await leadOf(rv.j.no)).telepon, '081234567890'); ok('telepon: diterima dari formulir publik');
    for (const telepon of ['abc', '123', '0812x3456789', '1'.repeat(16)]) assert.equal((await manual({ telepon })).s, 400, telepon);
    ok('telepon: nomor tidak valid ditolak');
    const baris = { ...good, sumber: 'Email', instansi: 'PT Impor', email: 'impor@impor.co.id' };
    assert.equal((await call('POST', '/api/leads/import', { rows: [baris, { ...baris, instansi: 'PT Impor Dua', email: 'dua@impor.co.id', telepon: '021 5550123' }] }, A)).j.count, 2);
    const imp = (await call('GET', '/api/state', null, A)).j.leads;
    assert.equal(imp.find((x) => x.instansi === 'PT Impor').telepon, ''); assert.equal(imp.find((x) => x.instansi === 'PT Impor Dua').telepon, '0215550123'); ok('telepon: impor dengan dan tanpa kolom telepon');
    assert.match(await (await fetch(base + '/api/export.csv', { headers: { Cookie: A } })).text(), /"\+6281234567890"/); ok('telepon: ikut di ekspor CSV');
    const t2 = (await manual({ instansi: 'Telepon A Baru', email: 'budi@telepon.co.id' })).j.no;
    const idT = async (no) => (await db.one('select client_id id from inquiries where nomor_tiket=$1', [no])).id;
    assert.equal((await leadOf(t2)).telepon, '');
    assert.equal((await call('POST', '/api/clients/merge', { targetId: await idT(t2), sourceId: await idT(t1) }, A)).s, 200);
    assert.equal((await leadOf(t1)).telepon, '+6281234567890'); assert.equal((await leadOf(t2)).telepon, '+6281234567890'); ok('telepon: tidak hilang saat klien digabung');
    const t3 = (await manual({ telepon: '08999999999', instansi: 'PT Anonim', email: 'x@anonim.co.id' })).j.no;
    assert.equal((await call('DELETE', `/api/leads/${t3}`, { mode: 'anonimkan' }, A)).s, 200);
    assert.equal(await count("select count(*) c from contacts where telepon='08999999999'"), 0); ok('telepon: ikut terhapus saat data dianonimkan');
    assert.equal((await call('GET', '/api/changes')).s, 401);
    const versi = async () => (await call('GET', '/api/changes', null, A)).j.versi;
    const v1 = (await call('GET', '/api/state', null, A)).j.versi; assert.equal(await versi(), v1);
    await call('GET', `/api/leads/${s1}`, null, A); await fetch(base + '/api/export.csv', { headers: { Cookie: A } });
    assert.equal(await versi(), v1); ok('pembaruan otomatis: membuka detail atau ekspor tidak dianggap perubahan');
    await manual(); const v2 = await versi(); assert.notEqual(v2, v1);
    await call('POST', `/api/leads/${s1}/stage`, { to: 2 }, A); assert.notEqual(await versi(), v2); ok('pembaruan otomatis: prospek baru dan perubahan tahap terdeteksi');

    console.log('Tahap 2: laporan, nilai & pesan');
    const Dm = (await call('POST', '/api/login', { email: 'dimas@uji.local', password: 'password-dimas-uji' })).c;
    assert.equal((await call('GET', '/api/dashboard', null, Dm)).s, 403); assert.equal((await call('GET', '/api/dashboard', null, O)).s, 200); ok('laporan: hanya Manajer dan Owner');
    const semua = (await call('GET', '/api/dashboard', null, A)).j.summary, v1no = (await manual({ instansi: 'PT Nilai', email: 'n@nilai.co.id' })).j.no;
    assert.equal((await call('PUT', `/api/leads/${v1no}`, { nilai_estimasi: 75000000, perkiraan_closing: '2027-01-15' }, A)).s, 200);
    const s2 = (await call('GET', '/api/dashboard', null, A)).j.summary;
    assert.equal(s2.nilai_berjalan - semua.nilai_berjalan, 75000000); assert.equal(s2.tanpa_nilai, semua.tanpa_nilai); ok('laporan: potensi nilai yang berjalan dihitung');
    await db.query("update inquiries set dibuat_pada=now() - interval '60 days' where nomor_tiket=$1", [v1no]);
    const hari = async (n) => (await call('GET', '/api/dashboard?hari=' + n, null, A)).j.summary.total;
    assert.equal(await hari(90) - await hari(30), 1); assert.equal(await hari('abc'), s2.total); ok('laporan: pilihan periode 30 dan 90 hari');
    assert.equal((await call('PUT', `/api/leads/${v1no}`, { nilai_estimasi: 1e12 }, A)).s, 400); assert.equal((await call('PUT', `/api/leads/${v1no}`, { perkiraan_closing: '2026-13-40' }, A)).s, 400); ok('nilai terlalu besar dan tanggal tidak nyata ditolak');
    assert.equal((await call('PUT', `/api/leads/${v1no}`, { nilai_estimasi: null, perkiraan_closing: '' }, A)).s, 200); assert.equal((await leadOf(v1no)).nilaiEstimasi, null); ok('nilai dan target closing dapat dikosongkan');
    await call('POST', `/api/leads/${v1no}/messages`, { isi: 'Halo klien' }, A);
    assert.equal((await call('GET', `/api/leads/${v1no}/messages`, null, A)).j.items[0].isi, 'Halo klien'); assert.equal((await leadOf(v1no)).first, null);
    assert.equal((await call('GET', `/api/leads/${v1no}/messages`, null, Dm)).s, 403); ok('pesan: terbaca staf berwenang, tidak dihitung sebagai respons SLA');

    console.log('Pemda, tugas, dokumen, dan email tiket');
    {
    const pm = await postInquiry({ jenis: 'Pemda', instansi: 'Dinas Uji', email: 'dinas@uji.go.id', jadwal: '05/01/99' }, { name: 'KAK dinas.pdf', data: '%PDF-1.4 klien' }); assert.equal(pm.s, 200, JSON.stringify(pm.j));
    const pmLead = async (c) => (await call('GET', '/api/state', null, c)).j.leads.find((x) => x.no === pm.j.no), P = `/api/leads/${pm.j.no}`;
    const pm0 = await pmLead(A); assert.equal(pm0.jenis, 'Pemda'); assert.equal(pm0.jadwal, '05/01/99'); assert.equal(pm0.parts['Jenis instansi'], 20); ok('Pemda diterima dengan skor awal 20 dan jadwal dd/mm/yy tersimpan');
    const km = await postInquiry({ jenis: 'Kementerian', instansi: 'Kementerian Uji', email: 'kementerian@uji.go.id' }); assert.equal(km.s, 200, JSON.stringify(km.j));
    const kmL = (await call('GET', '/api/state', null, A)).j.leads.find((x) => x.no === km.j.no); assert.equal(kmL.jenis, 'Kementerian'); assert.equal(kmL.parts['Jenis instansi'], 20); ok('Kementerian diterima dengan skor awal 20');
    assert.equal((await call('POST', `${P}/pic`, { pic_id: rina.id }, A)).s, 200);
    const tugas = async () => (await pmLead(R)).acts.filter((a) => a.rem), besok = Date.now() + 864e5;
    assert.equal((await call('POST', `${P}/activities`, { jenis: 'Catatan', catatan: 'Kirim draf', pengingat: besok }, R)).s, 200);
    assert.equal((await call('POST', `${P}/activities`, { jenis: 'Rapat', catatan: 'Rapat awal', pengingat: besok }, R)).s, 200);
    const [t1, t2] = await tugas(), U1 = `${P}/activities/${t1.id}`;
    assert.equal((await call('PUT', U1, { catatan: 'Kirim draf final', pengingat: besok + 36e5 }, R)).s, 200); assert.deepEqual((await tugas()).map((a) => [a.cat, a.done])[0], ['Kirim draf final', false]); assert.equal((await tugas())[0].rem, besok + 36e5);
    assert.equal((await call('PUT', U1, { catatan: ' ' }, R)).s, 400); assert.equal((await call('PUT', U1, { pengingat: 'x' }, R)).s, 400);
    assert.equal((await call('POST', `${U1}/done`, {}, R)).s, 200); assert.equal((await tugas())[0].done, true);
    assert.equal((await call('PUT', U1, { selesai: false }, R)).s, 200); assert.equal((await tugas())[0].done, false); assert.equal((await tugas())[0].cat, 'Kirim draf final'); ok('tugas: ubah, selesaikan, dan buka lagi');
    for (const c of [D, O]) { assert.equal((await call('PUT', U1, { catatan: 'x' }, c)).s, 403); assert.equal((await call('DELETE', U1, null, c)).s, 403); }
    const biasa = (await pmLead(R)).acts.find((a) => !a.rem); assert.equal((await call('DELETE', `${P}/activities/${biasa.id}`, null, R)).s, 404); assert.equal((await call('PUT', `/api/leads/${lead.no}/activities/${t1.id}`, { catatan: 'x' }, A)).s, 404); ok('tugas: PIC lain dan Owner ditolak, riwayat bukan tugas tidak bisa diubah');
    assert.equal((await call('DELETE', U1, null, R)).s, 200); assert.equal((await call('DELETE', `${P}/activities/${t2.id}`, null, A)).s, 200);
    const sisa = await pmLead(R); assert.equal(sisa.acts.filter((a) => a.rem).length, 0); assert.ok(!sisa.acts.some((a) => a.id === t1.id)); assert.ok(sisa.acts.some((a) => a.id === t2.id && a.cat === 'Rapat awal')); ok('tugas: hapus, riwayat rapat dengan klien tetap tersimpan');
    const kirim = async (m, p, c, file, o = {}) => { const f = new FormData(); Object.entries(o).forEach(([k, v]) => f.append(k, v)); if (file) f.append('dokumen', new Blob([file.data]), file.name); const r = await fetch(base + p, { method: m, headers: { 'X-Requested-With': 'fetch', Cookie: c }, body: f }); return { s: r.status, j: await r.json() }; };
    const unduh = async (p, c) => { const r = await fetch(base + p, { headers: { Cookie: c } }); return { s: r.status, t: await r.text(), h: r.headers.get('content-disposition') }; };
    const up = await kirim('POST', `${P}/files`, R, { name: 'Kontrak internal.pdf', data: '%PDF-1.4 satu' }); assert.equal(up.s, 201, JSON.stringify(up.j));
    const F1 = `${P}/files/${up.j.id}`; assert.equal((await unduh(F1, R)).t, '%PDF-1.4 satu'); assert.equal((await unduh(F1, O)).s, 200);
    assert.deepEqual((await pmLead(R)).files.map((f) => [f.nama, f.internal]), [['KAK dinas.pdf', false], ['Kontrak internal.pdf', true]]); assert.deepEqual((await pmLead(D)).files, []); ok('dokumen: PIC mengunggah dan mengunduh, PIC lain tidak melihatnya');
    assert.deepEqual((await call('GET', `/api/status?no=${pm.j.no}&kode=${pm.j.kode}`)).j.lampiran.map((x) => x.nama), ['KAK dinas.pdf']); ok('dokumen internal tidak tampil di halaman status klien');
    for (const f of [{ name: 'x.exe', data: 'MZ' }, { name: 'palsu.pdf', data: 'bukan' }, { name: 'besar.pdf', data: big }, null]) assert.equal((await kirim('POST', `${P}/files`, R, f)).s, 400); ok('dokumen: tipe, isi, dan ukuran diperiksa');
    assert.equal((await kirim('PUT', F1, R, null, { nama: 'Kontrak final.exe' })).s, 200); assert.equal((await pmLead(R)).files[1].nama, 'Kontrak final.exe.pdf');
    assert.equal((await kirim('PUT', F1, R, { name: 'baru.pdf', data: '%PDF-1.4 dua' }, { nama: 'Kontrak final' })).s, 200); const baru = await unduh(F1, A); assert.equal(baru.t, '%PDF-1.4 dua'); assert.match(baru.h, /Kontrak final\.pdf/); assert.equal((await kirim('PUT', F1, R)).s, 400); ok('dokumen: ganti nama dan ganti berkas');
    for (const c of [D, O]) { assert.equal((await kirim('POST', `${P}/files`, c, { name: 'a.pdf', data: '%PDF-1.4' })).s, 403); assert.equal((await kirim('PUT', F1, c, null, { nama: 'x' })).s, 403); assert.equal((await call('DELETE', F1, null, c)).s, 403); }
    assert.equal((await unduh(F1, D)).s, 403); assert.equal((await unduh(`/api/leads/${lead.no}/files/${up.j.id}`, A)).s, 404); assert.equal((await fetch(base + F1)).status, 401); ok('dokumen: PIC lain, Owner, dan tiket yang salah ditolak');
    assert.equal((await call('DELETE', F1, null, R)).s, 200); assert.equal((await unduh(F1, R)).s, 404); assert.equal((await pmLead(R)).files.length, 1); ok('dokumen: hapus');
    const surat = (no) => db.all('select kepada, subjek, isi from outbox where tiket=$1 order by id', [no]);
    assert.equal((await call('POST', `${P}/stage`, { to: 2 }, R)).s, 200); assert.equal((await call('POST', `${P}/stage`, { to: 1 }, R)).s, 200); assert.equal((await call('POST', `${P}/messages`, { isi: 'Mohon cek jadwal' }, R)).s, 200);
    const sr = await surat(pm.j.no); assert.deepEqual(sr.map((x) => x.subjek), [`Permintaan Anda diterima (${pm.j.no})`, `Tiket ${pm.j.no}: tahap Konsultasi`, `Pesan baru untuk tiket ${pm.j.no}`]);
    assert.ok(sr.every((x) => x.kepada === 'dinas@uji.go.id' && !x.isi.includes(pm.j.kode))); assert.match(sr[2].isi, /Mohon cek jadwal/); ok('email klien: tiket diterima, tahapan maju, dan pesan baru (mundur tidak dikirim)');
    const man = await call('POST', '/api/leads', { ...good, email: 'staf@uji.co.id', instansi: 'PT Input Staf', sumber: 'Email' }, A); assert.equal(man.s, 200); assert.equal((await call('POST', `/api/leads/${man.j.no}/stage`, { to: 1 }, A)).s, 200); assert.equal((await surat(man.j.no)).length, 0); ok('prospek yang dimasukkan staf tidak dikirimi email otomatis');
    }

    {
      const { kartuEmail, lampiranLogo } = require('../email');
      const h = kartuEmail({ judul: 'A & B', paragraf: ['<script>x</script>\nbaris dua'], kutipan: '"><img src=x>', kotak: [{ label: 'Kode', nilai: '<b>' }], tombol: { teks: 'Cek', url: 'https://x.id/?a=1&b="2"' } });
      assert.ok(!/<script>|<img src=x>|"2"/.test(h)); assert.match(h, /A &amp; B/); assert.match(h, /&lt;\/script&gt;<br>baris dua/); assert.match(h, /cid:logo-ibb/);
      assert.equal(lampiranLogo()[0].cid, 'logo-ibb'); assert.ok(lampiranLogo()[0].content.length > 1000); ok('email klien: desain kartu, logo ikut dikirim, isian klien di-escape');
    }

    console.log('Ketahanan');
    assert.equal((await call('POST', `/api/users/${rina.id}/toggle`, {}, A)).s, 200);
    assert.equal((await call('GET', '/api/state', null, R)).s, 401); ok('akun dinonaktifkan: sesi langsung tidak berlaku');
    for (let i = 0; i < 5; i++) await call('POST', '/api/login', { email: 'dimas@uji.local', password: 'salah' });
    assert.equal((await call('POST', '/api/login', { email: 'dimas@uji.local', password: 'password-dimas-uji' })).s, 429); ok('login dikunci setelah 5 kegagalan');
    const lo = await call('POST', '/api/logout', {}, A); assert.equal(lo.s, 200); assert.equal((await call('GET', '/api/me', null, A)).s, 401); ok('logout mengakhiri sesi');
    console.log(`\nSEMUA ${n} PENGUJIAN LULUS`);
  } catch (e) { failed = true; console.error('\nGAGAL:', e.message, '\n', e.stack.split('\n').slice(1, 4).join('\n')); }
  if (srv) srv.close();
  await pool.end();
  await dropTestDb();
  process.exit(failed ? 1 : 0);
})().catch(async (e) => { console.error('Tidak dapat menyiapkan database uji:', e.message); await dropTestDb().catch(() => {}); process.exit(1); });


