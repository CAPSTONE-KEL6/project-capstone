'use strict';
// Logika bisnis: konfigurasi skor & SLA, perhitungan skor, inquiry, data prospek, audit, email.
// Akses database lewat ./database.js (PostgreSQL).
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const db = require('./database');
const { all, one, query, tx } = db;

const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
fs.mkdirSync(path.join(DATA, 'uploads'), { recursive: true });

const ST = ['Baru', 'Dikualifikasi', 'Konsultasi', 'Penawaran', 'Selesai'];
const LISTS = {
  jenis: ['BUMN', 'Swasta', 'BUMD'],
  tgt: ['Dalam 1 bulan', '1 sampai 3 bulan', 'Lebih dari 3 bulan'],
  ang: ['', 'Di bawah Rp100 juta', 'Rp100 juta sampai Rp500 juta', 'Di atas Rp500 juta'],
  jadwal: ['', 'Kamis, 10.00 WIB', 'Kamis, 14.00 WIB', 'Jumat, 09.30 WIB'],
  sumber: ['Formulir web', 'Email', 'WhatsApp', 'Telepon', 'Referral', 'Lainnya'],
  jenisAktivitas: ['Email', 'Telepon / WhatsApp', 'Rapat', 'Catatan'],
};

// ---------- kategori layanan (tabel service_categories, bisa diubah tanpa ubah kode) ----------
async function categories(c) {
  return all('select id, nama, kelompok_skor from service_categories where aktif order by urutan, id', [], c);
}
async function categoryByName(nama, c) {
  return one('select id, nama, kelompok_skor from service_categories where aktif and nama=$1', [nama], c);
}

// ---------- konfigurasi skor & SLA (tabel scoring_rules + priority_rules) ----------
// Disusun menjadi objek Config yang sama seperti di docs/API.md.
const KET_KEYS = ['ketStrongMin', 'ketMin', 'ketShortMin', 'ketPts', 'ketStrongPts', 'ketShortPts'];
const KAT_KEYS = ['katHigh', 'katLow', 'katOther'];
async function getCfg(c) {
  const rules = await all('select komponen, kunci, nilai from scoring_rules', [], c);
  const prio = await all('select prioritas, skor_min, sla_jam_kerja from priority_rules', [], c);
  const cfg = { tgt: {}, ang: {}, sla: {} };
  for (const r of rules) {
    if (r.komponen === 'tgt' || r.komponen === 'ang') cfg[r.komponen][r.kunci] = r.nilai;
    else cfg[r.kunci] = r.nilai;
  }
  for (const p of prio) {
    cfg.sla[p.prioritas] = p.sla_jam_kerja;
    if (p.prioritas === 'Tinggi') cfg.hi = p.skor_min;
    if (p.prioritas === 'Sedang') cfg.mid = p.skor_min;
  }
  return cfg;
}
async function setCfg(cfg, c) {
  const run = async (cl) => {
    const up = 'insert into scoring_rules(komponen,kunci,nilai) values($1,$2,$3) on conflict(komponen,kunci) do update set nilai=excluded.nilai';
    for (const g of ['tgt', 'ang']) for (const [k, v] of Object.entries(cfg[g])) await query(up, [g, k, v], cl);
    for (const k of KET_KEYS) await query(up, ['ket', k, cfg[k]], cl);
    for (const k of KAT_KEYS) await query(up, ['kat', k, cfg[k]], cl);
    for (const [p, jam] of Object.entries(cfg.sla)) {
      const min = p === 'Tinggi' ? cfg.hi : p === 'Sedang' ? cfg.mid : 0;
      await query('update priority_rules set skor_min=$2, sla_jam_kerja=$3 where prioritas=$1', [p, min, jam], cl);
    }
  };
  return c ? run(c) : tx(run);
}

// ---------- skor dan SLA (jam kerja Senin-Jumat 09.00-17.00, zona waktu server; set TZ=Asia/Jakarta) ----------
function nextWork(d) {
  d = new Date(d);
  for (;;) {
    const w = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
    if (w > 0 && w < 6 && h >= 9 && h < 17) return d;
    if (w > 0 && w < 6 && h < 9) { d.setHours(9, 0, 0, 0); return d; }
    d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0);
  }
}
function addWH(t, h) {
  let d = nextWork(t);
  while (h > 1e-9) {
    const e = new Date(d); e.setHours(17, 0, 0, 0);
    const av = (e - d) / 36e5;
    if (h <= av) return +d + h * 36e5;
    h -= av; d = nextWork(+e + 1000);
  }
  return +d;
}
// x.kelompok = kelompok_skor kategori ('tinggi' | 'rendah' | 'lainnya')
function scoreOf(x, cfg) {
  const n = (x.ket || '').trim().length;
  const kelompok = x.kelompok || (/Kartu|Chip|Prabayar/i.test(x.kat) ? 'rendah' : /Lainnya/i.test(x.kat) ? 'lainnya' : 'tinggi');
  const p = {
    'Urgensi kebutuhan': cfg.tgt[x.tgt] || 0,
    'Kejelasan anggaran': cfg.ang[x.ang || ''] ?? cfg.ang[''] ?? 0,
    'Kelengkapan kebutuhan': n >= cfg.ketStrongMin ? cfg.ketStrongPts : n >= cfg.ketMin ? cfg.ketPts : n >= cfg.ketShortMin ? cfg.ketShortPts : 0,
    'Kesesuaian layanan': kelompok === 'rendah' ? cfg.katLow : kelompok === 'lainnya' ? cfg.katOther : cfg.katHigh,
  };
  const skor = Object.values(p).reduce((a, b) => a + b, 0);
  return { parts: p, skor, prio: skor >= cfg.hi ? 'Tinggi' : skor >= cfg.mid ? 'Sedang' : 'Rendah' };
}

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const ts = (ms) => (ms == null ? null : new Date(Number(ms)));

async function audit(pengguna, aksi, rincian = '', tiket = '', c, userId = null) {
  await query('insert into audit_log(pengguna,aksi,rincian,tiket,user_id) values($1,$2,$3,$4,$5)',
    [String(pengguna).slice(0, 120), aksi, String(rincian).slice(0, 300), tiket, userId], c);
}

// Nomor tiket IBB-YYMM-NNNN, dikunci per transaksi agar tidak bentrok saat inquiry bersamaan
async function ticketNo(d, c) {
  await query("select pg_advisory_xact_lock(hashtext('nomor_tiket'))", [], c);
  const p = 'IBB-' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + '-';
  const r = await one("select coalesce(max(split_part(nomor_tiket,'-',3)::int),0) m from inquiries where nomor_tiket like $1", [p + '%'], c);
  return p + String(r.m + 1).padStart(4, '0');
}

// ---------- membuat inquiry + klien + prospek dalam satu transaksi ----------
async function createInquiry(d, file, actor, opt = {}) {
  const at = opt.at || Date.now();
  return tx(async (c) => {
    const cfg = await getCfg(c);
    const kat = await categoryByName(d.kat, c);
    if (!kat) throw Object.assign(new Error('Kategori layanan tidak terdaftar.'), { status: 400 });
    const cl = await one(`insert into clients(nama_instansi,jenis_instansi) values($1,$2)
      on conflict(nama_instansi) do update set nama_instansi=excluded.nama_instansi returning id`, [d.instansi, d.jenis], c);
    const no = await ticketNo(new Date(at), c);
    const kode = crypto.randomBytes(5).toString('hex').toUpperCase();
    const i = await one(`insert into inquiries(nomor_tiket,client_id,kategori_id,nama_kontak,email,target_mulai,rentang_anggaran,keterangan,jadwal,persetujuan,persetujuan_pada,sumber,kode_hash,dibuat_pada)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,true,$10,$11,$12,$10) returning id`,
    [no, cl.id, kat.id, d.nama, d.email, d.tgt, d.ang || '', d.ket, d.jadwal || '', ts(at), d.sumber || 'Formulir web', sha(kode)], c);
    const sc = scoreOf({ ...d, kelompok: kat.kelompok_skor }, cfg);
    const l = await one(`insert into leads(inquiry_id,pic_id,skor,prioritas,tahapan,batas_sla,rincian_skor)
      values($1,$2,$3,$4,0,$5,$6) returning id`,
    [i.id, opt.picId || null, sc.skor, sc.prio, ts(addWH(at, cfg.sla[sc.prio])), JSON.stringify(sc.parts)], c);
    await query('insert into stage_history(lead_id,dari,ke,oleh,waktu) values($1,$2,$3,$4,$5)', [l.id, '-', 'Baru', 'Sistem', ts(at)], c);
    if (file) {
      await query('insert into attachments(inquiry_id,nama_berkas,nama_simpan,tipe,ukuran_kb) values($1,$2,$3,$4,$5)',
        [i.id, file.nama, file.simpan, file.tipe, Math.ceil(file.ukuran / 1024)], c);
    }
    await audit(actor, 'Inquiry masuk', `${d.instansi} (${d.sumber || 'Formulir web'})`, no, c, opt.userId || null);
    return { no, kode, leadId: l.id, skor: sc.skor, prio: sc.prio };
  });
}

// ---------- tampilan prospek (bentuk Lead di docs/API.md) ----------
const LEAD_SQL = `select nomor_tiket no, nama_kontak nama, email, nama_instansi instansi, jenis_instansi jenis, kategori kat,
  kelompok_skor kelompok, target_mulai tgt, rentang_anggaran ang, keterangan ket, jadwal, sumber src, epoch_ms(dibuat_pada) created,
  lead_id lid, inquiry_id iid, pic_id "picId", pic_nama pic, skor, prioritas prio, tahapan stage,
  epoch_ms(batas_sla) due, epoch_ms(respons_pertama) first, rincian_skor parts
  from v_prospek`;
async function enrich(rows, c) {
  if (!rows.length) return [];
  const lids = rows.map((r) => r.lid), iids = rows.map((r) => r.iid);
  const acts = await all(`select lead_id, id, epoch_ms(dibuat_pada) t, jenis, catatan cat, oleh "by", coalesce(epoch_ms(pengingat),0) rem, selesai done
    from activities where lead_id = any($1) order by id`, [lids], c);
  const hist = await all('select lead_id, epoch_ms(waktu) t, dari, ke, oleh "by" from stage_history where lead_id = any($1) order by id', [lids], c);
  const files = await all('select distinct on (inquiry_id) inquiry_id, nama_berkas from attachments where inquiry_id = any($1) order by inquiry_id, id', [iids], c);
  const group = (arr, key) => arr.reduce((m, x) => { const k = x[key]; delete x[key]; (m[k] ||= []).push(x); return m; }, {});
  const A = group(acts, 'lead_id'), Hh = group(hist, 'lead_id');
  const F = Object.fromEntries(files.map((f) => [f.inquiry_id, f.nama_berkas]));
  return rows.map(({ lid, iid, kelompok, ...r }) => ({ ...r, acts: A[lid] || [], hist: Hh[lid] || [], file: F[iid] || '' }));
}
async function leadsFor(user, c) {
  const rows = user.peran === 'pic'
    ? await all(LEAD_SQL + ' where pic_id=$1 order by dibuat_pada desc', [user.id], c)
    : await all(LEAD_SQL + ' order by dibuat_pada desc', [], c);
  return enrich(rows, c);
}
async function leadByNo(no, c) {
  const r = await one(LEAD_SQL + ' where nomor_tiket=$1', [no], c);
  return r ? (await enrich([r], c))[0] : null;
}
const rawLead = (no, c) => one(`select l.id lid, l.pic_id, l.tahapan, l.respons_pertama, i.id iid, i.email, i.nama_kontak
  from leads l join inquiries i on i.id=l.inquiry_id where i.nomor_tiket=$1`, [no], c);

// ---------- email (SMTP bila diatur; selain itu dicatat di outbox) ----------
const transporter = process.env.SMTP_HOST ? nodemailer.createTransport({
  host: process.env.SMTP_HOST, port: +process.env.SMTP_PORT || 587, secure: process.env.SMTP_SECURE === 'true',
  auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
}) : null;
async function sendMail(to, subject, text, tiket = '') {
  let status = 'tersimpan (SMTP belum diatur)';
  if (transporter) {
    try { await transporter.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, replyTo: process.env.MAIL_REPLY_TO || undefined, subject, text }); status = 'terkirim'; }
    catch (e) { status = 'gagal: ' + String(e.message).slice(0, 120); }
  }
  await query('insert into outbox(kepada,subjek,isi,status,tiket) values($1,$2,$3,$4,$5)', [to, subject.slice(0, 200), text, status, tiket]);
  return status;
}

module.exports = {
  db, tx, DATA, ST, LISTS, KET_KEYS, KAT_KEYS, categories, categoryByName, getCfg, setCfg, addWH, scoreOf, sha, ts,
  audit, createInquiry, leadsFor, leadByNo, rawLead, sendMail, transporter,
};
