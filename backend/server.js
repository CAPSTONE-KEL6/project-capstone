'use strict';
const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');
const L = require('./lib');
const { kartuEmail } = require('./email');
const db = require('./database');
const { ST, LISTS } = L;
const { all, one, query } = db;

const app = express();
app.disable('x-powered-by');
const VERCEL = !!process.env.VERCEL;
if (process.env.TRUST_PROXY || VERCEL) app.set('trust proxy', 1);
const PROD = VERCEL || process.env.NODE_ENV === 'production';
if (VERCEL) {
  // Tiap instance serverless punya memori sendiri, jadi nilai-nilai ini tidak boleh dibuat acak saat start.
  const kurang = ['DATABASE_URL', 'CAPTCHA_SECRET', 'STAFF_PATH_ADMIN', 'STAFF_PATH_MANAJER', 'STAFF_PATH_PIC'].filter((k) => !process.env[k]);
  if (kurang.length) throw new Error('Environment variable belum diisi di Vercel: ' + kurang.join(', '));
}
const PORT = process.env.PORT || 3000;
const INQUIRY_LIMIT = Number(process.env.INQUIRY_RATE_LIMIT) || 10;
const HOME_URL = process.env.PUBLIC_URL || '/';
const STAFF_PATHS = {};
for (const [peran, env] of Object.entries({ admin: 'STAFF_PATH_ADMIN', manajer: 'STAFF_PATH_MANAJER', pic: 'STAFF_PATH_PIC' })) {
  const p = String(process.env[env] || '');
  STAFF_PATHS[peran] = /^\/[A-Za-z0-9_-]{8,120}$/.test(p) ? p : '/s-' + crypto.randomBytes(18).toString('base64url');
  if (!p) console.log(`STAFF_PATH_${peran.toUpperCase()}=${STAFF_PATHS[peran]} (tambahkan ke .env agar tidak berubah saat restart)`);
}

async function init() { await db.migrate(); }

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
  if (PROD) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
app.use(express.json({ limit: '100kb' }));
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET', 'HEAD'].includes(req.method) && req.get('X-Requested-With') !== 'fetch') return res.status(400).json({ error: 'Permintaan tidak valid.' });
  next();
});
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/cron', async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.get('authorization') !== `Bearer ${secret}`) return res.status(401).json({ error: 'Tidak berwenang.' });
  await bersihkan();
  await L.sweepDueReminders();
  await L.sweepRetention();
  res.json({ ok: true });
});

const tooMany = (res, retryAfterMs) => {
  if (retryAfterMs) res.setHeader('Retry-After', Math.ceil(retryAfterMs / 1000));
  return res.status(429).json({ error: 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.' });
};

const cookie = (req, n) => (req.headers.cookie || '').split(';').map((s) => s.trim().split('=')).find((p) => p[0] === n)?.[1];
async function setSession(req, res, uid) {
  const sid = crypto.randomBytes(32).toString('hex');
  await query("insert into sessions(id,user_id,kedaluwarsa,alamat_ip) values($1,$2,now() + interval '8 hours',$3)", [L.sha(sid), uid, String(req.ip || '').slice(0, 64)]);
  await query('update users set login_terakhir=now() where id=$1', [uid]);
  res.setHeader('Set-Cookie', `sid=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800${PROD ? '; Secure' : ''}`);
}
function clearSessionCookie(res) { res.setHeader('Set-Cookie', `sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${PROD ? '; Secure' : ''}`); }
function auth(...roles) {
  return async (req, res, next) => {
    const sid = cookie(req, 'sid');
    const u = sid && await one(`select u.id,u.nama,u.email,u.peran from sessions s join users u on u.id=s.user_id
      where s.id=$1 and s.kedaluwarsa>now() and u.aktif`, [L.sha(sid)]);
    if (!u) return res.status(401).json({ error: 'Sesi berakhir. Silakan masuk kembali.' });
    if (roles.length && !roles.includes(u.peran)) return res.status(403).json({ error: 'Anda tidak memiliki akses.' });
    req.user = u; next();
  };
}

const str = (v, max) => String(v ?? '').trim().slice(0, max);
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 120;
const num = (v) => (v === '' || v == null ? null : Number(v));
async function clean(b, manual) {
  const rawVolume = b.volume ?? b.jumlah;
  const volumeStr = str(rawVolume, 20);
  const volume = volumeStr === '' ? null : Number(volumeStr);
  const d = { nama: str(b.nama, 100), email: str(b.email, 120).toLowerCase(), telepon: L.cleanPhone(b.telepon), instansi: str(b.instansi, 150), jenis: str(b.jenis, 20), kat: str(b.kategori ?? b.kat, 60), tgt: str(b.target ?? b.tgt, 30), ang: str(b.anggaran ?? b.ang, 40), ket: str(b.keterangan ?? b.ket, 3000), jadwal: str(b.jadwal, 40), volume, sumber: manual ? str(b.sumber, 20) : 'Formulir web' };
  if (!d.nama || !d.instansi || !d.ket) return { error: 'Lengkapi seluruh kolom wajib.' };
  if (!emailOk(d.email)) return { error: 'Format email tidak valid.' };
  if (d.telepon === null) return { error: 'Nomor telepon tidak valid. Contoh: 0812 3456 7890.' };
  if (volume !== null && (!Number.isInteger(volume) || volume < 0 || volume > 1000000000)) return { error: 'Jumlah kebutuhan harus berupa bilangan bulat nonnegatif.' };
  if (!LISTS.jenis.includes(d.jenis) || !LISTS.tgt.includes(d.tgt) || !LISTS.ang.includes(d.ang) || !LISTS.sumber.includes(d.sumber)) return { error: 'Pilihan formulir tidak valid.' };
  const salahJadwal = L.jadwalError(d.jadwal);
  if (salahJadwal) return { error: salahJadwal };
  if (!(await L.categoryByName(d.kat))) return { error: 'Pilihan formulir tidak valid.' };
  return { d };
}
function zipHasEntry(b, target) {
  if (b.length < 22 || !(b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04)) return false;
  let eocd = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) {
    if (b.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return false;
  const count = b.readUInt16LE(eocd + 10);
  let off = b.readUInt32LE(eocd + 16);
  for (let n = 0; n < count && off + 46 <= b.length; n++) {
    if (b.readUInt32LE(off) !== 0x02014b50) return false;
    const nameLen = b.readUInt16LE(off + 28), extra = b.readUInt16LE(off + 30), comment = b.readUInt16LE(off + 32);
    if (b.slice(off + 46, off + 46 + nameLen).toString('utf8') === target) return true;
    off += 46 + nameLen + extra + comment;
  }
  return false;
}
const MAGIC = {
  pdf: (b) => b.slice(0, 5).toString() === '%PDF-',
  docx: (b) => zipHasEntry(b, 'word/document.xml'),
};
function saveFile(f) {
  if (!f) return null;
  const ext = path.extname(f.originalname).slice(1).toLowerCase();
  if (!MAGIC[ext]) throw Object.assign(new Error('Dokumen harus berformat PDF atau DOCX.'), { status: 400 });
  if (!MAGIC[ext](f.buffer)) throw Object.assign(new Error('Isi berkas tidak sesuai dengan formatnya.'), { status: 400 });
  const simpan = crypto.randomBytes(16).toString('hex') + '.' + ext;
  return { nama: path.basename(f.originalname).replace(/[^\w.\- ]/g, '_').slice(0, 120), simpan, tipe: ext, size: f.size, isi: f.buffer };
}
// Vercel menolak kiriman di atas 4,5 MB, jadi batas berkas 4 MB.
const MAKS_MB = 4;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAKS_MB * 1024 * 1024, files: 1, fields: 20 } });
const terimaBerkas = (kolom) => (req, res, next) => upload.single(kolom)(req, res, (err) => {
  if (err) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? `Ukuran dokumen maksimal ${MAKS_MB} MB.` : 'Gagal membaca formulir.' });
  next();
});
const situs = (req) => process.env.PUBLIC_URL?.replace(/\/+$/, '') || `${req.protocol}://${req.get('host')}`;
const tautanStatus = (req, no) => `${situs(req)}/?tiket=${encodeURIComponent(no)}#cek-status`;
/* Kabar perkembangan tiket ke klien. Hanya untuk tiket dari formulir web yang kode aksesnya masih berlaku,
   karena prospek yang dimasukkan staf tidak punya kode akses. Kegagalan email tidak menggagalkan aksi utamanya. */
async function kabariKlien(req, l, subjek, { teks, judul, paragraf, kotak = [], kutipan }, sekali) {
  try {
    const i = await one("select sumber='Formulir web' and kode_kedaluwarsa>now() boleh from inquiries where id=$1", [l.iid]);
    if (!i?.boleh) return '';
    if (sekali && await one("select 1 from outbox where tiket=$1 and subjek=$2 and status='terkirim' limit 1", [l.no, subjek])) return '';
    const url = tautanStatus(req, l.no), petunjuk = 'Gunakan kode akses dari email konfirmasi pertama Anda.';
    const html = kartuEmail({ judul, paragraf: [`Yth. ${l.nama_kontak},`, paragraf], kutipan, kotak: [{ label: 'Nomor tiket', nilai: l.no }, ...kotak], tombol: { teks: 'Cek status tiket', url }, penutup: [petunjuk] });
    return await L.sendMail(l.email, subjek, `Yth. ${l.nama_kontak},\n\n${teks}\n\nNomor tiket : ${l.no}\nCek status  : ${url}\n${petunjuk}\n\nSalam,\nPT Indo Buana Berkah`, l.no, { html });
  } catch (e) { console.error(e); return 'gagal'; }
}
const KABAR_TAHAP = {
  1: 'Permintaan Anda sudah kami periksa dan sedang kami tindak lanjuti.',
  2: 'Permintaan Anda masuk tahap konsultasi. Tim kami akan menghubungi Anda untuk membahas kebutuhannya.',
  3: 'Permintaan Anda masuk tahap penawaran. Tim kami sedang menyiapkan atau sudah mengirimkan penawaran.',
  4: 'Permintaan Anda sudah selesai diproses. Terima kasih atas kepercayaan Anda.',
};

app.get('/api/captcha', async (req, res) => {
  const t = await L.throttleHit('cap:' + req.ip, 40, 600e3);
  if (t.limited) return tooMany(res, t.retryAfterMs);
  res.json(await L.newCaptcha(req.ip));
});

app.post('/api/inquiries', terimaBerkas('lampiran'), async (req, res) => {
  try {
    const t = await L.throttleHit('inq:' + req.ip, INQUIRY_LIMIT, 3600e3);
    if (t.limited) return tooMany(res, t.retryAfterMs);
    if (req.body.website) return res.json({ no: 'IBB-0000-0000', kode: 'XXXXXXXXXX' });
    if (req.body.persetujuan !== 'true') return res.status(400).json({ error: 'Persetujuan penggunaan data wajib dicentang.' });
    if (!(await L.verifyCaptcha(req.body.captcha_id, req.body.captcha_jawaban))) {
      return res.status(400).json({ error: 'Kode keamanan salah atau sudah kedaluwarsa. Muat ulang kode lalu coba lagi.' });
    }
    const v = await clean(req.body, false);
    if (v.error) return res.status(400).json({ error: v.error });
    const file = saveFile(req.file);
    const r = await L.createInquiry(v.d, file, 'Pengunjung');
    // Ditunggu sebelum membalas: di serverless, pekerjaan setelah respons bisa terhenti.
    const emails = [L.sendMail(v.d.email, `Permintaan Anda diterima (${r.no})`, `Yth. ${v.d.nama},\n\nTerima kasih telah menghubungi PT Indo Buana Berkah. Permintaan Anda untuk ${v.d.kat} telah kami terima.\n\nNomor tiket : ${r.no}\nKode akses  : ${r.kode}\nCek status  : ${tautanStatus(req, r.no)}\n\nTim kami akan menghubungi Anda paling lambat 2 hari kerja.\n\nSalam,\nPT Indo Buana Berkah`, r.no, { sensitive: true, html: kartuEmail({
      judul: 'Permintaan Anda sudah kami terima',
      paragraf: [`Yth. ${v.d.nama},`, `Terima kasih telah menghubungi PT Indo Buana Berkah. Permintaan Anda untuk ${v.d.kat} telah kami terima.`],
      kotak: [{ label: 'Nomor tiket', nilai: r.no }, { label: 'Kode akses', nilai: r.kode }],
      tombol: { teks: 'Cek status tiket', url: tautanStatus(req, r.no) },
      penutup: ['Tim kami akan menghubungi Anda paling lambat 2 hari kerja.'],
      catatan: 'Simpan kode akses ini dan jangan bagikan ke orang lain.',
    }) })];
    if (process.env.ADMIN_NOTIFY) emails.push(L.sendMail(process.env.ADMIN_NOTIFY, `Inquiry baru ${r.no}: ${v.d.instansi}`, `${v.d.instansi} (${v.d.jenis}) mengajukan ${v.d.kat}.\nPrioritas ${r.prio} (skor ${r.skor}).`, r.no));
    await Promise.allSettled(emails);
    res.json({ no: r.no, kode: r.kode });
  } catch (e) {
    if (!e.status) console.error(e);
    res.status(e.status || 500).json({ error: e.status ? e.message : 'Terjadi kesalahan pada server.' });
  }
});

app.get('/api/status', async (req, res) => {
  const t = await L.throttleHit('st:' + req.ip, 30, 600e3);
  if (t.limited) return tooMany(res, t.retryAfterMs);
  const no = str(req.query.no, 20).toUpperCase(), kode = str(req.query.kode, 20).toUpperCase();
  const r = await one(`select i.id iid, i.kode_hash h, i.nomor_tiket no, k.nama kat, epoch_ms(i.dibuat_pada) created,
    epoch_ms(i.kode_kedaluwarsa) kedaluwarsa, i.dihapus_pada, i.jadwal, l.tahapan stage
    from inquiries i join leads l on l.inquiry_id=i.id join service_categories k on k.id=i.kategori_id where i.nomor_tiket=$1`, [no]);
  const ok = r && !r.dihapus_pada && crypto.timingSafeEqual(Buffer.from(r.h), Buffer.from(L.sha(kode)));
  if (!ok) return res.status(404).json({ error: 'Tiket tidak ditemukan. Periksa nomor tiket dan kode akses pada email konfirmasi.' });
  if (r.kedaluwarsa < Date.now()) return res.status(410).json({ error: 'Tautan status sudah kedaluwarsa. Silakan hubungi tim kami.' });
  const lampiran = await all('select nama_berkas nama, tipe, ukuran_kb from attachments where inquiry_id=$1 and not internal order by id', [r.iid]);
  const pesan = await L.ticketMessages(r.iid);
  res.json({ no: r.no, kat: r.kat, created: r.created, stage: r.stage, jadwal: r.jadwal, kedaluwarsa: r.kedaluwarsa, lampiran, pesan });
});

app.get('/api/options', async (_req, res) => {
  res.json({ kategori: (await L.categories()).map((x) => x.nama), ...LISTS });
});

app.post('/api/login', async (req, res) => {
  const email = str(req.body.email, 120).toLowerCase();
  const key = 'login:' + req.ip + ':' + email;
  const lim = await L.throttleHit(key, 5, 900e3, 900e3);
  if (lim.limited) return tooMany(res, lim.retryAfterMs);
  const u = await one('select * from users where email=$1 and aktif', [email]);
  if (!u || !bcrypt.compareSync(String(req.body.password || ''), u.password_hash)) {
    await L.audit(email || '-', 'Login gagal', req.ip);
    return res.status(401).json({ error: 'Email atau password salah.' });
  }
  await L.throttleReset(key);
  await setSession(req, res, u.id);
  await L.audit(u.nama, 'Login', u.peran, '', undefined, u.id);
  res.json({ ok: true });
});
app.post('/api/logout', auth(), async (req, res) => {
  await query('delete from sessions where id=$1', [L.sha(cookie(req, 'sid'))]);
  clearSessionCookie(res); res.json({ ok: true });
});
app.get('/api/me', auth(), (req, res) => res.json(req.user));
app.post('/api/me/password', auth(), async (req, res) => {
  const now = String(req.body.password || ''), next = String(req.body.passwordBaru || '');
  if (next.length < 10) return res.status(400).json({ error: 'Password baru minimal 10 karakter.' });
  const u = await one('select id,password_hash from users where id=$1 and aktif', [req.user.id]);
  if (!u || !bcrypt.compareSync(now, u.password_hash)) return res.status(400).json({ error: 'Password saat ini salah.' });
  await L.tx(async (c) => {
    await query('update users set password_hash=$1, password_diubah_pada=now() where id=$2', [bcrypt.hashSync(next, 10), req.user.id], c);
    await query('delete from sessions where user_id=$1', [req.user.id], c);
    await L.audit(req.user.nama, 'Password diubah', 'Akun sendiri', '', c, req.user.id);
  });
  clearSessionCookie(res);
  res.json({ ok: true });
});
app.get('/api/staff-path', auth(), (req, res) => res.json({ path: STAFF_PATHS[req.user.peran] }));

const canEdit = (u, l) => u.peran === 'manajer' || (u.peran === 'pic' && l.pic_id === u.id);
const getLead = async (req, res) => {
  const l = await L.rawLead(req.params.no);
  if (!l) { res.status(404).json({ error: 'Prospek tidak ditemukan.' }); return null; }
  if (req.user.peran === 'pic' && l.pic_id !== req.user.id) { res.status(403).json({ error: 'Prospek ini tidak ditugaskan kepada Anda.' }); return null; }
  return l;
};
// Respons pertama (SLA) hanya dihitung bila klien benar-benar dihubungi, bukan saat kartu digeser atau catatan internal ditulis.
const KONTAK_KLIEN = ['Email', 'Telepon / WhatsApp', 'Rapat'];
const firstResponse = (lid, c) => query('update leads set respons_pertama=coalesce(respons_pertama,now()) where id=$1', [lid], c);
const act = (l, u, jenis, catatan, c, pengingat = null) => query('insert into activities(lead_id,user_id,oleh,jenis,catatan,pengingat) values($1,$2,$3,$4,$5,$6)', [l.lid, u.id, u.nama, jenis, catatan, pengingat], c);

app.get('/api/state', auth(), async (req, res) => {
  const u = req.user;
  const versi = await L.dataVersion(); // dibaca lebih dulu: perubahan di tengah pengambilan akan memicu muat ulang, bukan terlewat
  const users = u.peran === 'manajer' ? await all('select id,nama,email,peran,aktif::int aktif from users order by id')
    : await all("select id,nama,peran,1 aktif from users where peran='pic' and aktif order by id");
  const logs = u.peran === 'pic' ? [] : await all('select epoch_ms(waktu) t,pengguna u,aksi a,rincian d,tiket no from audit_log order by id desc limit 200');
  res.json({ versi, me: u, leads: await L.leadsFor(u), logs, cfg: await L.getCfg(), users, options: { kategori: (await L.categories()).map((x) => x.nama), ...LISTS } });
});

app.get('/api/changes', auth(), async (_req, res) => res.json({ versi: await L.dataVersion() }));

app.get('/api/leads', auth(), async (req, res) => {
  const f = { q: str(req.query.q, 120), prio: str(req.query.prio, 10), stage: req.query.stage, pic: req.query.pic, unassigned: req.query.unassigned === '1', kat: str(req.query.kat, 60), hasil: str(req.query.hasil, 10), limit: req.query.limit, offset: req.query.offset };
  res.json(await L.listLeads(req.user, f));
});
app.get('/api/leads/:no', auth(), async (req, res) => {
  const l = await L.leadByNo(req.params.no);
  if (!l) return res.status(404).json({ error: 'Prospek tidak ditemukan.' });
  await L.audit(req.user.nama, 'Detail prospek dibuka', l.instansi, l.no, undefined, req.user.id);
  res.json(L.redactFor(req.user, l));
});
app.get('/api/dashboard', auth('manajer', 'admin'), async (req, res) => {
  const hari = Number(req.query.hari);
  res.json(await L.dashboard(req.user, [30, 90, 365].includes(hari) ? hari : 0));
});
app.get('/api/reminders', auth(), async (req, res) => res.json({ items: await L.remindersFor(req.user) }));
app.get('/api/notifications', auth(), async (req, res) => res.json({ items: await L.listNotifications(req.user.id) }));
app.post('/api/notifications/read', auth(), async (req, res) => { await L.markNotificationsRead(req.user.id); res.json({ ok: true }); });
app.get('/api/clients', auth(), async (req, res) => {
  const rows = await all(`select c.id, c.nama_instansi nama, c.jenis_instansi jenis, c.alamat, c.kota, c.bidang_usaha "bidangUsaha", c.situs_web "situsWeb",
    count(i.id)::int jumlah_inquiry, max(epoch_ms(i.dibuat_pada)) inquiry_terakhir
    from clients c left join inquiries i on i.client_id=c.id
    group by c.id order by inquiry_terakhir desc nulls last`);
  res.json({ items: rows });
});
// Kontak klien hanya untuk Manajer, Owner, dan PIC yang menangani prospek klien itu. Profil dan daftar prospeknya terlihat semua staf.
async function clientAccess(id, user) {
  if (!Number.isInteger(id)) return null;
  const own = user.peran === 'pic' ? 'and exists(select 1 from leads l join inquiries i on i.id=l.inquiry_id where i.client_id=c.id and l.pic_id=$2)' : '';
  return one(`select c.id, c.nama_instansi nama, c.jenis_instansi jenis, c.alamat, c.kota, c.bidang_usaha "bidangUsaha", c.situs_web "situsWeb" from clients c where c.id=$1 ${own}`,
    user.peran === 'pic' ? [id, user.id] : [id]);
}
app.get('/api/clients/:id', auth(), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Klien tidak valid.' });
  const c = await clientAccess(id, { peran: 'manajer' });
  if (!c) return res.status(404).json({ error: 'Klien tidak ditemukan.' });
  const boleh = !!(await clientAccess(id, req.user));
  const leads = await all(`select i.nomor_tiket no, k.nama kat, l.tahapan stage, l.prioritas prio, l.skor, epoch_ms(i.dibuat_pada) created
    from inquiries i join leads l on l.inquiry_id=i.id join service_categories k on k.id=i.kategori_id
    where i.client_id=$1 order by i.dibuat_pada desc`, [id]);
  res.json({ ...c, leads, contacts: boleh ? await L.contactsFor(id) : [], kontakTerbatas: !boleh });
});
app.get('/api/clients/:id/contacts', auth(), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Klien tidak valid.' });
  if (!(await clientAccess(id, req.user))) return res.status(404).json({ error: 'Klien tidak ditemukan.' });
  res.json({ items: await L.contactsFor(id) });
});
app.post('/api/clients/:id/contacts', auth('manajer', 'pic'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Klien tidak valid.' });
  if (!(await clientAccess(id, req.user))) return res.status(404).json({ error: 'Klien tidak ditemukan.' });
  res.status(201).json(await L.addContact(id, req.body, req.user));
});
app.delete('/api/contacts/:id', auth('manajer', 'pic'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Kontak tidak valid.' });
  const c = await one('select client_id "clientId" from contacts where id=$1', [id]);
  if (!c || !(await clientAccess(c.clientId, req.user))) return res.status(404).json({ error: 'Kontak tidak ditemukan.' });
  await L.removeContact(id, req.user);
  res.json({ ok: true });
});

app.put('/api/clients/:id', auth('manajer'), async (req, res) => {
  try { res.json(await L.updateClient(Number(req.params.id), req.body || {}, req.user)); }
  catch (e) { res.status(e.status || 500).json({ error: e.status ? e.message : 'Gagal memperbarui profil klien.' }); }
});

app.post('/api/clients/merge', auth('manajer'), async (req, res) => {
  try {
    const targetId = Number(req.body.targetId ?? req.body.target_id);
    const sourceId = Number(req.body.sourceId ?? req.body.source_id);
    const r = await L.mergeClients(targetId, sourceId, req.user);
    res.json({ ok: true, ...r });
  } catch (e) { res.status(e.status || 500).json({ error: e.status ? e.message : 'Gagal menggabungkan klien.' }); }
});

app.post('/api/leads', auth('manajer', 'pic'), async (req, res) => {
  const v = await clean(req.body, true);
  if (v.error) return res.status(400).json({ error: v.error });
  const r = await L.createInquiry(v.d, null, req.user.nama, { picId: req.user.peran === 'pic' ? req.user.id : null, userId: req.user.id });
  res.json({ no: r.no });
});

app.put('/api/leads/:no', auth('manajer', 'pic'), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  if (!canEdit(req.user, l)) return res.status(403).json({ error: 'Anda tidak berwenang mengubah prospek ini.' });
  // null berarti dikosongkan; hanya kolom yang tidak dikirim (undefined) yang dibiarkan
  const nilaiEstimasi = req.body.nilai_estimasi !== undefined ? req.body.nilai_estimasi : req.body.nilaiEstimasi;
  const perkiraanClosing = req.body.perkiraan_closing !== undefined ? req.body.perkiraan_closing : req.body.perkiraanClosing;
  const sets = []; const params = [l.lid];
  if (nilaiEstimasi !== undefined) {
    const n = nilaiEstimasi === '' || nilaiEstimasi == null ? null : Number(nilaiEstimasi);
    if (n != null && (!Number.isFinite(n) || n < 0 || n >= 1e12)) return res.status(400).json({ error: 'Nilai estimasi tidak valid.' });
    params.push(n); sets.push(`nilai_estimasi=$${params.length}`);
  }
  if (perkiraanClosing !== undefined) {
    const d = String(perkiraanClosing || '').trim();
    if (d && (!/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(Date.parse(d)))) return res.status(400).json({ error: 'Perkiraan closing harus format YYYY-MM-DD.' });
    params.push(d || null); sets.push(`perkiraan_closing=$${params.length}`);
  }
  if (!sets.length) return res.status(400).json({ error: 'Tidak ada perubahan.' });
  await query(`update leads set ${sets.join(', ')} where id=$1`, params);
  await L.audit(req.user.nama, 'Prospek diperbarui', sets.join(', '), req.params.no, undefined, req.user.id);
  res.json({ ok: true });
});

app.post('/api/leads/:no/stage', auth('manajer', 'pic'), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  const to = Number(req.body.to);
  const hasil = req.body.hasil ? str(req.body.hasil, 10).toLowerCase() : null;
  const alasan = str(req.body.alasan_kalah ?? req.body.alasanKalah, 300);
  const nilaiEstimasi = req.body.nilai_estimasi ?? req.body.nilaiEstimasi;
  if (!canEdit(req.user, l)) return res.status(403).json({ error: 'Anda tidak berwenang mengubah prospek ini.' });
  if (!Number.isInteger(to) || to < 0 || to > 4) return res.status(400).json({ error: 'Tahapan tidak valid.' });
  if (l.tahapan >= 4) return res.status(409).json({ error: 'Prospek sudah selesai dan tidak dapat diubah.' });
  if (to === l.tahapan) return res.json({ ok: true });
  if (to === 4) {
    if (!L.HASIL.includes(hasil)) return res.status(400).json({ error: 'Pilih hasil akhir: diterima atau ditolak.' });
    if (hasil === 'kalah' && !alasan) return res.status(400).json({ error: 'Alasan ditolak wajib diisi.' });
    const n = nilaiEstimasi === '' || nilaiEstimasi == null ? null : Number(nilaiEstimasi);
    if (n != null && (!Number.isFinite(n) || n < 0 || n >= 1e12)) return res.status(400).json({ error: 'Nilai estimasi tidak valid.' });
  }
  await L.tx(async (c) => {
    const closeFields = to === 4
      ? ', hasil=$3, alasan_kalah=$4, nilai_estimasi=coalesce($5, nilai_estimasi), ditutup_pada=now()'
      : ", hasil=null, alasan_kalah='', ditutup_pada=null";
    const params = to === 4 ? [to, l.lid, hasil, hasil === 'kalah' ? alasan : '', (nilaiEstimasi === '' || nilaiEstimasi == null ? null : Number(nilaiEstimasi))] : [to, l.lid];
    await query(`update leads set tahapan=$1 ${closeFields} where id=$2`, params, c);
    await query('insert into stage_history(lead_id,dari,ke,oleh,user_id) values($1,$2,$3,$4,$5)', [l.lid, ST[l.tahapan], ST[to], req.user.nama, req.user.id], c);
    await L.audit(req.user.nama, 'Tahapan diubah', `${ST[l.tahapan]} -> ${ST[to]}${to===4 ? ` (${L.HASIL_LABEL[hasil]})` : ''}`, req.params.no, c, req.user.id);
  });
  // Hanya saat maju, dan sekali per tahapan, agar koreksi kartu tidak membanjiri klien.
  const email = to > l.tahapan ? await kabariKlien(req, l, `Tiket ${l.no}: tahap ${ST[to]}`, {
    teks: KABAR_TAHAP[to], judul: 'Ada perkembangan pada tiket Anda', paragraf: KABAR_TAHAP[to], kotak: [{ label: 'Tahapan sekarang', nilai: ST[to] }],
  }, true) : '';
  res.json({ ok: true, email });
});

app.post('/api/leads/:no/pic', auth('manajer'), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  const id = req.body.pic_id ? Number(req.body.pic_id) : null;
  const pic = id && await one("select id,nama from users where id=$1 and peran='pic' and aktif", [id]);
  if (id && !pic) return res.status(400).json({ error: 'PIC tidak valid.' });
  if (l.tahapan >= 4) return res.status(409).json({ error: 'Prospek sudah selesai.' });
  const nm = pic ? pic.nama : 'belum ada';
  await L.tx(async (c) => {
    await query('update leads set pic_id=$1 where id=$2', [id, l.lid], c);
    await act(l, req.user, 'Catatan', 'PIC ditetapkan: ' + nm, c);
    await L.audit(req.user.nama, 'PIC ditetapkan', nm, req.params.no, c, req.user.id);
    if (pic) await L.notify(pic.id, { jenis: 'assignment', judul: `Prospek ditugaskan (${req.params.no})`, isi: `Anda ditugaskan ke ${req.params.no}.`, tiket: req.params.no }, c);
  });
  res.json({ ok: true });
});

app.post('/api/leads/:no/activities', auth('manajer', 'pic'), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  if (!canEdit(req.user, l)) return res.status(403).json({ error: 'Anda tidak berwenang mengubah prospek ini.' });
  const jenis = str(req.body.jenis, 30), cat = str(req.body.catatan, 1000), rem = req.body.pengingat ? Number(req.body.pengingat) : null;
  if (!LISTS.jenisAktivitas.includes(jenis) || !cat) return res.status(400).json({ error: 'Jenis dan catatan wajib diisi.' });
  await L.tx(async (c) => {
    await act(l, req.user, jenis, cat, c, Number.isFinite(rem) ? L.ts(rem) : null);
    if (KONTAK_KLIEN.includes(jenis)) await firstResponse(l.lid, c);
    await L.audit(req.user.nama, 'Aktivitas dicatat', cat.slice(0, 60), req.params.no, c, req.user.id);
  });
  res.json({ ok: true });
});

app.post('/api/leads/:no/activities/:aid/done', auth('manajer', 'pic'), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  if (!canEdit(req.user, l)) return res.status(403).json({ error: 'Tidak berwenang.' });
  const aid = Number(req.params.aid);
  if (!Number.isInteger(aid)) return res.status(400).json({ error: 'Aktivitas tidak valid.' });
  await query('update activities set selesai=true where id=$1 and lead_id=$2', [aid, l.lid]);
  await L.audit(req.user.nama, 'Tugas selesai', '', req.params.no, undefined, req.user.id); res.json({ ok: true });
});

/* Tugas adalah aktivitas yang punya pengingat; catatan tanpa pengingat tetap menjadi riwayat dan tidak bisa diubah. */
async function getTugas(req, res) {
  const l = await getLead(req, res); if (!l) return null;
  if (!canEdit(req.user, l)) { res.status(403).json({ error: 'Tidak berwenang.' }); return null; }
  const aid = Number(req.params.aid);
  const a = Number.isSafeInteger(aid) && await one('select id, jenis, catatan, pengingat, selesai from activities where id=$1 and lead_id=$2 and pengingat is not null', [aid, l.lid]);
  if (!a) { res.status(404).json({ error: 'Tugas tidak ditemukan.' }); return null; }
  return { l, a };
}
app.put('/api/leads/:no/activities/:aid', auth('manajer', 'pic'), async (req, res) => {
  const t = await getTugas(req, res); if (!t) return;
  const b = req.body || {};
  const cat = b.catatan === undefined ? t.a.catatan : str(b.catatan, 1000);
  const rem = b.pengingat === undefined ? +new Date(t.a.pengingat) : Number(b.pengingat);
  if (!cat) return res.status(400).json({ error: 'Isi tugas wajib diisi.' });
  if (!(rem > 0 && rem < 4102444800000)) return res.status(400).json({ error: 'Jatuh tempo tidak valid.' });
  const selesai = b.selesai === undefined ? t.a.selesai : b.selesai === true;
  await query('update activities set catatan=$2, pengingat=$3, selesai=$4 where id=$1', [t.a.id, cat, L.ts(rem), selesai]);
  await L.audit(req.user.nama, 'Tugas diubah', cat.slice(0, 60), req.params.no, undefined, req.user.id);
  res.json({ ok: true });
});
app.delete('/api/leads/:no/activities/:aid', auth('manajer', 'pic'), async (req, res) => {
  const t = await getTugas(req, res); if (!t) return;
  // Riwayat kontak dengan klien adalah bukti SLA: yang dihapus hanya pengingatnya.
  if (KONTAK_KLIEN.includes(t.a.jenis)) await query('update activities set pengingat=null, selesai=false where id=$1', [t.a.id]);
  else await query('delete from activities where id=$1', [t.a.id]);
  await L.audit(req.user.nama, 'Tugas dihapus', t.a.catatan.slice(0, 60), req.params.no, undefined, req.user.id);
  res.json({ ok: true });
});

app.post('/api/leads/:no/email', auth('manajer', 'pic'), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  if (!canEdit(req.user, l)) return res.status(403).json({ error: 'Tidak berwenang.' });
  const subjek = str(req.body.subjek, 150), isi = str(req.body.isi, 5000);
  if (!subjek || !isi) return res.status(400).json({ error: 'Subjek dan isi wajib diisi.' });
  const status = await L.sendMail(l.email, subjek, isi, req.params.no, { html: kartuEmail({ judul: subjek, paragraf: isi.split(/\r?\n\s*\r?\n/) }) });
  await L.tx(async (c) => {
    await act(l, req.user, 'Email', `Email "${subjek}" - ${status}`.slice(0, 1000), c);
    if (status === 'terkirim') await firstResponse(l.lid, c);
    await L.audit(req.user.nama, 'Email balasan', status, req.params.no, c, req.user.id);
  });
  res.json({ status });
});

app.get('/api/leads/:no/messages', auth(), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  res.json({ items: await L.ticketMessages(l.iid) });
});
app.post('/api/leads/:no/messages', auth('manajer', 'pic', 'admin'), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  if (req.user.peran === 'pic' && l.pic_id !== req.user.id) return res.status(403).json({ error: 'Tidak berwenang.' });
  const isi = str(req.body.isi, 2000);
  if (!isi) return res.status(400).json({ error: 'Isi pesan wajib diisi.' });
  const msg = await L.addTicketMessage(l.iid, req.user, isi);
  await L.tx(async (c) => {
    await act(l, req.user, 'Catatan', `Pesan portal status: ${isi}`.slice(0, 1000), c);
    await L.audit(req.user.nama, 'Pesan portal status', '', req.params.no, c, req.user.id);
  });
  const email = await kabariKlien(req, l, `Pesan baru untuk tiket ${l.no}`, {
    teks: `Ada pesan baru dari ${req.user.nama}, tim PT Indo Buana Berkah:\n\n${isi}`, judul: 'Ada pesan baru dari tim kami', paragraf: `Pesan dari ${req.user.nama}, tim PT Indo Buana Berkah:`, kutipan: isi,
  });
  res.json({ ok: true, pesan: msg, email });
});

app.get('/api/leads/:no/file', auth(), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  await kirimBerkas(req, res, await one('select * from attachments where inquiry_id=$1 order by id limit 1', [l.iid]));
});
async function kirimBerkas(req, res, f) {
  if (!f || !f.isi) return res.status(404).json({ error: 'Tidak ada dokumen.' });
  await L.audit(req.user.nama, 'Dokumen diunduh', f.nama_berkas, req.params.no, undefined, req.user.id);
  // Dikirim bertahap (stream) agar berkas besar tidak terkena batas ukuran respons Vercel.
  res.attachment(f.nama_berkas);
  const potongan = [];
  for (let i = 0; i < f.isi.length; i += 65536) potongan.push(f.isi.subarray(i, i + 65536));
  Readable.from(potongan).pipe(res);
}

// ---------- dokumen tiket: lihat, unggah, ganti nama/berkas, hapus ----------
const MAKS_DOKUMEN = 20;
const wajibUbah = (req, res, l) => canEdit(req.user, l) || (res.status(403).json({ error: 'Anda tidak berwenang mengubah prospek ini.' }), false);
const getBerkas = async (req, res, l, kolom) => {
  const id = Number(req.params.fid);
  const f = Number.isSafeInteger(id) && await one(`select ${kolom} from attachments where id=$1 and inquiry_id=$2`, [id, l.iid]);
  if (!f) res.status(404).json({ error: 'Dokumen tidak ditemukan.' });
  return f || null;
};
app.get('/api/leads/:no/files/:fid', auth(), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  const f = await getBerkas(req, res, l, '*'); if (!f) return;
  await kirimBerkas(req, res, f);
});
app.post('/api/leads/:no/files', auth('manajer', 'pic'), terimaBerkas('dokumen'), async (req, res) => {
  const l = await getLead(req, res); if (!l || !wajibUbah(req, res, l)) return;
  if (!req.file) return res.status(400).json({ error: 'Pilih dokumen terlebih dahulu.' });
  const f = saveFile(req.file);
  if ((await one('select count(*) c from attachments where inquiry_id=$1', [l.iid])).c >= MAKS_DOKUMEN) return res.status(400).json({ error: `Maksimal ${MAKS_DOKUMEN} dokumen per tiket.` });
  const r = await one('insert into attachments(inquiry_id,nama_berkas,nama_simpan,tipe,ukuran_kb,isi,internal,oleh) values($1,$2,$3,$4,$5,$6,true,$7) returning id',
    [l.iid, f.nama, f.simpan, f.tipe, Math.ceil(f.size / 1024), f.isi, req.user.nama]);
  await L.audit(req.user.nama, 'Dokumen diunggah', f.nama, req.params.no, undefined, req.user.id);
  res.status(201).json({ id: r.id });
});
app.put('/api/leads/:no/files/:fid', auth('manajer', 'pic'), terimaBerkas('dokumen'), async (req, res) => {
  const l = await getLead(req, res); if (!l || !wajibUbah(req, res, l)) return;
  const lama = await getBerkas(req, res, l, 'id, nama_berkas, tipe'); if (!lama) return;
  const f = saveFile(req.file), tipe = f ? f.tipe : lama.tipe;
  // Ekstensi selalu mengikuti jenis berkasnya, apa pun nama yang diketik.
  const dasar = str(req.body?.nama, 120).replace(/\.(pdf|docx)$/i, '').replace(/[^\w.\- ]/g, '_').trim().slice(0, 110);
  if (!f && !dasar) return res.status(400).json({ error: 'Nama dokumen wajib diisi.' });
  const nama = dasar ? `${dasar}.${tipe}` : f.nama;
  if (f) await query('update attachments set nama_berkas=$2, nama_simpan=$3, tipe=$4, ukuran_kb=$5, isi=$6, oleh=$7, dibuat_pada=now() where id=$1', [lama.id, nama, f.simpan, f.tipe, Math.ceil(f.size / 1024), f.isi, req.user.nama]);
  else await query('update attachments set nama_berkas=$2 where id=$1', [lama.id, nama]);
  await L.audit(req.user.nama, f ? 'Dokumen diganti' : 'Nama dokumen diubah', `${lama.nama_berkas} -> ${nama}`, req.params.no, undefined, req.user.id);
  res.json({ ok: true });
});
app.delete('/api/leads/:no/files/:fid', auth('manajer', 'pic'), async (req, res) => {
  const l = await getLead(req, res); if (!l || !wajibUbah(req, res, l)) return;
  const f = await getBerkas(req, res, l, 'id, nama_berkas'); if (!f) return;
  await query('delete from attachments where id=$1', [f.id]);
  await L.audit(req.user.nama, 'Dokumen dihapus', f.nama_berkas, req.params.no, undefined, req.user.id);
  res.json({ ok: true });
});

app.get('/api/leads/:no/legal', auth(), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  res.json({ items: await L.legalFor(req.params.no) });
});
app.put('/api/leads/:no/legal', auth('manajer', 'pic'), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  if (!canEdit(req.user, l)) return res.status(403).json({ error: 'Anda tidak berwenang mengubah prospek ini.' });
  const items = Array.isArray(req.body.items) ? req.body.items : (req.body.komponen ? [req.body] : null);
  res.json({ items: await L.setLegal(req.params.no, items, req.user) });
});

app.delete('/api/leads/:no', auth('manajer'), async (req, res) => {
  const l = await getLead(req, res); if (!l) return;
  const mode = str(req.body.mode, 20) || 'anonimkan';
  if (!['anonimkan', 'hapus'].includes(mode)) return res.status(400).json({ error: 'Mode harus anonimkan atau hapus.' });
  await L.anonymizeInquiry(req.params.no, mode, req.user.nama, str(req.body.alasan, 200), req.user.id);
  res.json({ ok: true, mode, no: req.params.no });
});

app.get('/api/export.csv', auth(), async (req, res) => {
  const q = (s) => '"' + String(s ?? '').replace(/"/g, '""') + '"';
  const rows = [['Tiket', 'Masuk', 'Instansi', 'Jenis', 'Kategori', 'Skor', 'Prioritas', 'Tahapan', 'PIC', 'Batas SLA', 'Respons pertama', 'Hasil', 'Nilai estimasi', 'Sumber', 'Telepon']].concat((await L.leadsFor(req.user)).filter((l) => !l.terbatas).map((l) => [l.no, new Date(l.created).toISOString(), l.instansi, l.jenis, l.kat, l.skor, l.prio, ST[l.stage], l.pic || '', new Date(l.due).toISOString(), l.first ? new Date(l.first).toISOString() : '', L.HASIL_LABEL[l.hasil] || '', l.nilaiEstimasi ?? '', l.src, l.telepon]));
  await L.audit(req.user.nama, 'Ekspor CSV', rows.length - 1 + ' baris', '', undefined, req.user.id);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8'); res.setHeader('Content-Disposition', 'attachment; filename="prospek-ibb.csv"');
  res.send('\ufeff' + rows.map((r) => r.map(q).join(',')).join('\r\n'));
});

app.post('/api/leads/import', auth('manajer', 'pic'), async (req, res) => {
  const rows = req.body.rows;
  if (!Array.isArray(rows) || !rows.length || rows.length > 200) return res.status(400).json({ error: 'Data impor harus berisi 1 sampai 200 baris.' });
  const validRows = [], errors = [];
  for (const [idx, r] of rows.entries()) {
    const v = await clean(r || {}, true);
    if (v.error) errors.push(`Baris ${idx + 2}: ${v.error}`); else validRows.push(v.d);
  }
  if (errors.length) return res.status(400).json({ error: `Format tidak sesuai (${errors.length} baris bermasalah).`, details: errors.slice(0, 10) });
  const picId = req.user.peran === 'pic' ? req.user.id : null;
  for (const d of validRows) await L.createInquiry(d, null, req.user.nama, { picId, userId: req.user.id });
  await L.audit(req.user.nama, 'Impor CSV', `${validRows.length} prospek berhasil diimpor`, '', undefined, req.user.id);
  res.json({ ok: true, count: validRows.length });
});

const NUM_KEYS = [...L.KET_KEYS, ...L.KAT_KEYS, ...L.VOL_KEYS, 'hi', 'mid'];
app.put('/api/config', auth('manajer'), async (req, res) => {
  const c = req.body.cfg, cur = await L.getCfg(), isNum = (x) => x !== null && x !== '' && Number.isFinite(+x) && +x >= 0 && +x <= 1000000000;
  if (!c || !['tgt', 'ang', 'jenis', 'sla'].every((k) => c[k] && Object.keys(cur[k]).every((kk) => isNum(c[k][kk]))) || !NUM_KEYS.every((k) => isNum(c[k]))) return res.status(400).json({ error: 'Nilai pengaturan tidak valid.' });
  const next = { ...cur }; for (const k of NUM_KEYS) next[k] = +c[k];
  for (const g of ['tgt', 'ang', 'jenis', 'sla']) { next[g] = {}; for (const k of Object.keys(cur[g])) next[g][k] = +c[g][k]; }
  await L.tx(async (cl) => {
    await L.setCfg(next, cl);
    if (req.body.recalc) {
      for (const l of (await L.leadsFor(req.user, cl)).filter((x) => x.stage < 4)) {
        const kat = await L.categoryByName(l.kat, cl);
        const sc = L.scoreOf({ ...l, kelompok: kat && kat.kelompok_skor }, next);
        await query(`update leads set skor=$1, prioritas=$2, batas_sla=$3, rincian_skor=$4
          where inquiry_id=(select id from inquiries where nomor_tiket=$5)`, [sc.skor, sc.prio, L.ts(L.addWH(l.created, next.sla[sc.prio])), JSON.stringify(sc.parts), l.no], cl);
      }
    }
    await L.audit(req.user.nama, 'Pengaturan diubah', req.body.recalc ? 'Skor dihitung ulang' : 'Disimpan', '', cl, req.user.id);
  });
  res.json({ ok: true });
});

app.post('/api/users', auth('manajer'), async (req, res) => {
  const nama = str(req.body.nama, 80), email = str(req.body.email, 120).toLowerCase(), peran = str(req.body.peran, 10), pw = String(req.body.password || '');
  if (!nama || !emailOk(email) || !['admin', 'pic', 'manajer'].includes(peran)) return res.status(400).json({ error: 'Data pengguna tidak valid.' });
  if (pw.length < 10) return res.status(400).json({ error: 'Password minimal 10 karakter.' });
  if (await one('select 1 from users where email=$1', [email])) return res.status(409).json({ error: 'Email sudah terdaftar.' });
  await query('insert into users(nama,email,password_hash,peran) values($1,$2,$3,$4)', [nama, email, bcrypt.hashSync(pw, 10), peran]);
  await L.audit(req.user.nama, 'Pengguna ditambahkan', `${email} (${peran})`, '', undefined, req.user.id); res.json({ ok: true });
});
app.post('/api/users/:id/toggle', auth('manajer'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Pengguna tidak valid.' });
  if (id === req.user.id) return res.status(400).json({ error: 'Anda tidak dapat menonaktifkan akun sendiri.' });
  await L.tx(async (c) => {
    await query('update users set aktif = not aktif where id=$1', [id], c);
    await query('delete from sessions where user_id=$1', [id], c);
    await L.audit(req.user.nama, 'Status pengguna diubah', String(id), '', c, req.user.id);
  });
  res.json({ ok: true });
});

for (const [peran, rute] of Object.entries(STAFF_PATHS)) {
  app.get(rute, (req, res) => {
    fs.readFile(path.join(__dirname, 'public', 'index.html'), 'utf8', (err, html) => {
      if (err) return res.status(500).send('Gagal memuat halaman.');
      res.type('html').send(html.replace('data-crm-role=""', `data-crm-role="${peran}"`).replace('data-home-url="/"', `data-home-url="${HOME_URL.replace(/"/g, '')}"`));
    });
  });
}

const CRM_ASSETS = {
  '/crm.js': path.join(__dirname, 'public', 'crm.js'),
  '/crm.css': path.join(__dirname, 'public', 'crm.css'),
  '/logo-ibb.png': path.join(__dirname, 'public', 'logo-ibb.png'),
};
for (const [rute, berkas] of Object.entries(CRM_ASSETS)) app.get(rute, (_req, res) => res.sendFile(berkas));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'], maxAge: PROD ? '1h' : 0 }));
app.use('/api', (req, res) => res.status(404).json({ error: 'Tidak ditemukan.' }));
app.use((err, req, res, next) => {
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Terjadi kesalahan pada server.' });
});
async function bersihkan() {
  await query('delete from sessions where kedaluwarsa<now()');
  await query("delete from auth_throttle where jendela_mulai < now() - interval '2 days' and (terkunci_sampai is null or terkunci_sampai < now())");
}
setInterval(() => bersihkan().catch(() => {}), 3600e3).unref();
setInterval(() => L.sweepDueReminders().catch(() => {}), 30 * 60e3).unref();
setInterval(() => L.sweepRetention().catch(() => {}), 6 * 3600e3).unref();

app.init = init;
if (require.main === module) {
  init().then(() => app.listen(PORT, () => console.log(`PT Indo Buana Berkah berjalan di http://localhost:${PORT}`)))
    .catch((e) => { console.error('Gagal menyiapkan database:', e.message, '\nPeriksa DATABASE_URL dan pastikan PostgreSQL berjalan.'); process.exit(1); });
}
module.exports = app;

