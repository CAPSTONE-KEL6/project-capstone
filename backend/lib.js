'use strict';
// Logika bisnis: konfigurasi skor & SLA, perhitungan skor, inquiry, data prospek, audit, email.
// Akses database lewat ./database.js (PostgreSQL).
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const db = require('./database');
const { lampiranLogo } = require('./email');
const { all, one, query, tx } = db;

const ST = ['Baru', 'Dikualifikasi', 'Konsultasi', 'Penawaran', 'Selesai'];
const HASIL = ['menang', 'kalah'];
// Nilai di database tetap menang/kalah; yang dilihat pengguna selalu diterima/ditolak.
const HASIL_LABEL = { menang: 'diterima', kalah: 'ditolak' };
const LEGAL_COMPONENTS = ['akta', 'NIB', 'NPWP', 'identitas_pengurus', 'perizinan_khusus', 'pks_po'];
const STATUS_ACCESS_TTL_DAYS = Math.min(Math.max(Number(process.env.STATUS_ACCESS_TTL_DAYS) || 90, 1), 3650);
const RETENTION_DAYS = Math.min(Math.max(Number(process.env.RETENTION_DAYS) || 365, 30), 36500);
const CAPTCHA_TTL_MS = 5 * 60e3;
const CAPTCHA_SECRET = process.env.CAPTCHA_SECRET || crypto.randomBytes(24).toString('hex');
const CAPTCHA_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LISTS = {
  jenis: ['BUMN', 'Swasta', 'BUMD', 'Pemda', 'Kementerian'],
  tgt: ['Dalam 1 bulan', '1 sampai 3 bulan', 'Lebih dari 3 bulan'],
  ang: ['', 'Di bawah Rp100 juta', 'Rp100 juta sampai Rp500 juta', 'Di atas Rp500 juta'],
  sumber: ['Formulir web', 'Email', 'WhatsApp', 'Telepon', 'Referral', 'Lainnya'],
  jenisAktivitas: ['Email', 'Telepon / WhatsApp', 'Rapat', 'Catatan'],
  hasil: HASIL,
  komponenLegal: LEGAL_COMPONENTS,
  statusLegal: ['lengkap', 'belum'],
};

// ---------- kategori layanan (tabel service_categories, bisa diubah tanpa ubah kode) ----------
async function categories(c) {
  return all('select id, nama, kelompok_skor from service_categories where aktif order by urutan, id', [], c);
}
async function categoryByName(nama, c) {
  return one('select id, nama, kelompok_skor from service_categories where aktif and nama=$1', [nama], c);
}

// ---------- konfigurasi skor & SLA (tabel scoring_rules + priority_rules) ----------
const KET_KEYS = ['ketStrongMin', 'ketMin', 'ketShortMin', 'ketPts', 'ketStrongPts', 'ketShortPts'];
const KAT_KEYS = ['katHigh', 'katLow', 'katOther'];
const VOL_KEYS = ['volHighMin', 'volHighPts', 'volMidMin', 'volMidPts', 'volLowPts'];
async function getCfg(c) {
  const rules = await all('select komponen, kunci, nilai from scoring_rules', [], c);
  const prio = await all('select prioritas, skor_min, sla_jam_kerja from priority_rules', [], c);
  const cfg = { tgt: {}, ang: {}, jenis: {}, sla: {} };
  for (const r of rules) {
    if (r.komponen === 'tgt' || r.komponen === 'ang' || r.komponen === 'jenis') cfg[r.komponen][r.kunci] = r.nilai;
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
    for (const g of ['tgt', 'ang', 'jenis']) for (const [k, v] of Object.entries(cfg[g] || {})) await query(up, [g, k, v], cl);
    for (const k of KET_KEYS) await query(up, ['ket', k, cfg[k]], cl);
    for (const k of KAT_KEYS) await query(up, ['kat', k, cfg[k]], cl);
    for (const k of VOL_KEYS) if (cfg[k] !== undefined) await query(up, ['vol', k, cfg[k]], cl);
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
function scoreOf(x, cfg) {
  const n = (x.ket || '').trim().length;
  const kelompok = x.kelompok || (/Kartu|Chip|Prabayar/i.test(x.kat) ? 'rendah' : /Lainnya/i.test(x.kat) ? 'lainnya' : 'tinggi');
  const vol = x.volume === '' || x.volume == null ? null : Number(x.volume);
  const volPts = vol == null || Number.isNaN(vol)
    ? 0
    : vol >= (cfg.volHighMin ?? 10000) ? (cfg.volHighPts ?? 10)
      : vol >= (cfg.volMidMin ?? 1000) ? (cfg.volMidPts ?? 5)
        : (cfg.volLowPts ?? 0);
  const p = {
    'Jenis instansi': cfg.jenis?.[x.jenis] ?? 0,
    'Urgensi kebutuhan': cfg.tgt[x.tgt] || 0,
    'Kejelasan anggaran': cfg.ang[x.ang || ''] ?? cfg.ang[''] ?? 0,
    'Kelengkapan kebutuhan': n >= cfg.ketStrongMin ? cfg.ketStrongPts : n >= cfg.ketMin ? cfg.ketPts : n >= cfg.ketShortMin ? cfg.ketShortPts : 0,
    'Kesesuaian layanan': kelompok === 'rendah' ? cfg.katLow : kelompok === 'lainnya' ? cfg.katOther : cfg.katHigh,
    'Volume kebutuhan': volPts,
  };
  const skor = Math.min(100, Object.values(p).reduce((a, b) => a + b, 0));
  return { parts: p, skor, prio: skor >= cfg.hi ? 'Tinggi' : skor >= cfg.mid ? 'Sedang' : 'Rendah' };
}

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const ts = (ms) => (ms == null ? null : new Date(Number(ms)));
const safeText = (v, max) => String(v ?? '').trim().slice(0, max);

const captchaHash = (id, jawaban) => sha(`${CAPTCHA_SECRET}:${id}:${jawaban}`);
function captchaSvg(jawaban) {
  const letters = [...jawaban].map((ch, i) => {
    const x = 26 + i * 36, y = 38 + (i % 2 ? 4 : -3), rot = ((i * 17) % 21) - 10;
    return `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-family="monospace" font-size="28" font-weight="700" fill="#123d2b">${ch}</text>`;
  }).join('');
  const lines = [0, 1, 2].map((i) => `<path d="M8 ${14 + i * 15} L168 ${22 + i * 11}" stroke="#8ab79d" stroke-width="1" opacity=".55"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="176" height="56" viewBox="0 0 176 56" role="img" aria-label="Kode keamanan"><rect width="176" height="56" rx="8" fill="#f1f7f3"/>${lines}${letters}</svg>`;
  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
}
async function newCaptcha(ip) {
  await query("delete from captcha_challenges where kedaluwarsa < now() - interval '1 day'").catch(() => {});
  const id = crypto.randomBytes(12).toString('hex');
  const jawaban = Array.from(crypto.randomBytes(4), (b) => CAPTCHA_ALPHABET[b % CAPTCHA_ALPHABET.length]).join('');
  const kedaluwarsa = ts(Date.now() + CAPTCHA_TTL_MS);
  await query('insert into captcha_challenges(id,jawaban_hash,kedaluwarsa,alamat_ip) values($1,$2,$3,$4)',
    [id, captchaHash(id, jawaban), kedaluwarsa, String(ip || '').slice(0, 64)]);
  const out = { id, svg: captchaSvg(jawaban), kedaluwarsa: kedaluwarsa.getTime() };
  if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) out.jawabanUji = jawaban;
  return out;
}
async function verifyCaptcha(id, jawaban, c) {
  const cid = safeText(id, 24), ans = safeText(jawaban, 10).toUpperCase();
  if (!/^[a-f0-9]{24}$/.test(cid) || !ans) return false;
  const r = await one('select id, jawaban_hash, kedaluwarsa, dipakai_pada from captcha_challenges where id=$1', [cid], c);
  if (!r || r.dipakai_pada || new Date(r.kedaluwarsa).getTime() < Date.now()) return false;
  const want = captchaHash(cid, ans);
  if (!crypto.timingSafeEqual(Buffer.from(r.jawaban_hash, 'hex'), Buffer.from(want, 'hex'))) return false;
  const used = await query('update captcha_challenges set dipakai_pada=now() where id=$1 and dipakai_pada is null returning id', [cid], c);
  return used.rowCount === 1;
}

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

/* Nomor telepon disimpan tanpa spasi dan tanda baca, mis. "+62 812-3456" menjadi "+628123456".
   Hasil: '' bila kosong, null bila bukan nomor telepon (8 sampai 15 angka). */
function cleanPhone(v) {
  const s = String(v ?? '').trim();
  if (!s) return '';
  if (s.length > 40 || !/^\+?[\d\s().-]+$/.test(s)) return null;
  const n = s.replace(/[\s().-]/g, '');
  return /^\+?\d{8,15}$/.test(n) ? n : null;
}
/* Tanggal konsultasi dd/mm/yy: opsional, harus tanggal yang ada, dan belum lewat menurut WIB. */
function jadwalError(v) {
  if (!v) return '';
  const m = /^(\d{2})\/(\d{2})\/(\d{2})$/.exec(v);
  const iso = m && `20${m[3]}-${m[2]}-${m[1]}`, t = iso && new Date(iso + 'T00:00:00Z');
  if (!m || Number.isNaN(+t) || t.toISOString().slice(0, 10) !== iso) return 'Tanggal konsultasi harus berformat dd/mm/yy, contoh: 05/01/27.';
  return iso < new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10) ? 'Tanggal konsultasi sudah lewat.' : '';
}
async function createInquiry(d, file, actor, opt = {}) {
  const at = opt.at || Date.now();
  return tx(async (c) => {
    const cfg = await getCfg(c);
    const kat = await categoryByName(d.kat, c);
    if (!kat) throw Object.assign(new Error('Kategori layanan tidak terdaftar.'), { status: 400 });
    const cl = await one(`insert into clients(nama_instansi,jenis_instansi) values($1,$2)
      on conflict(nama_instansi) do update set jenis_instansi=excluded.jenis_instansi returning id`, [d.instansi, d.jenis], c);
    const no = await ticketNo(new Date(at), c);
    const kode = crypto.randomBytes(5).toString('hex').toUpperCase();
    const vol = d.volume === '' || d.volume == null ? null : Number(d.volume);
    const kedaluwarsa = ts(at + STATUS_ACCESS_TTL_DAYS * 864e5);
    const i = await one(`insert into inquiries(nomor_tiket,client_id,kategori_id,nama_kontak,email,target_mulai,rentang_anggaran,keterangan,jadwal,volume,persetujuan,persetujuan_pada,sumber,kode_hash,dibuat_pada,kode_kedaluwarsa)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true,$11,$12,$13,$11,$14) returning id`,
    [no, cl.id, kat.id, d.nama, d.email, d.tgt, d.ang || '', d.ket, d.jadwal || '', vol, ts(at), d.sumber || 'Formulir web', sha(kode), kedaluwarsa], c);
    const sc = scoreOf({ ...d, volume: vol, kelompok: kat.kelompok_skor }, cfg);
    const l = await one(`insert into leads(inquiry_id,pic_id,skor,prioritas,tahapan,batas_sla,rincian_skor)
      values($1,$2,$3,$4,0,$5,$6) returning id`,
    [i.id, opt.picId || null, sc.skor, sc.prio, ts(addWH(at, cfg.sla[sc.prio])), JSON.stringify(sc.parts)], c);
    await query('insert into stage_history(lead_id,dari,ke,oleh,waktu) values($1,$2,$3,$4,$5)', [l.id, '-', 'Baru', 'Sistem', ts(at)], c);
    await query('insert into legal_checklist(inquiry_id,komponen) select $1,k from unnest($2::varchar[]) k', [i.id, LEGAL_COMPONENTS], c);
    await query('update contacts set utama=false where client_id=$1 and utama', [cl.id], c);
    await query('insert into contacts(client_id,inquiry_id,nama,email,telepon,utama) values($1,$2,$3,$4,$5,true)', [cl.id, i.id, d.nama, d.email, d.telepon || ''], c);
    if (file) {
      await query('insert into attachments(inquiry_id,nama_berkas,nama_simpan,tipe,ukuran_kb,isi) values($1,$2,$3,$4,$5,$6)',
        [i.id, file.nama, file.simpan, file.tipe, Math.ceil(file.size / 1024), file.isi], c);
    }
    await audit(actor, 'Inquiry masuk', `${d.instansi} (${d.sumber || 'Formulir web'})`, no, c, opt.userId || null);
    await notifyRole('manajer', { jenis: 'inquiry_baru', judul: `Inquiry baru ${no}`, isi: `${d.instansi} - ${d.kat} (${sc.prio})`, tiket: no }, c);
    return { no, kode, leadId: l.id, skor: sc.skor, prio: sc.prio };
  });
}

const LEAD_SQL = `select nomor_tiket no, nama_kontak nama, email, nama_instansi instansi, jenis_instansi jenis, kategori kat,
  kelompok_skor kelompok, target_mulai tgt, rentang_anggaran ang, keterangan ket, jadwal, volume, sumber src, epoch_ms(dibuat_pada) created,
  epoch_ms(kode_kedaluwarsa) "kodeKedaluwarsa", epoch_ms(dianonimkan_pada) "dianonimkanPada",
  lead_id lid, inquiry_id iid, client_id "clientId", pic_id "picId", pic_nama pic, skor, prioritas prio, tahapan stage,
  epoch_ms(batas_sla) due, epoch_ms(respons_pertama) first, rincian_skor parts,
  hasil, alasan_kalah "alasanKalah", nilai_estimasi "nilaiEstimasi", mata_uang "mataUang", epoch_ms(ditutup_pada) "ditutupPada",
  perkiraan_closing::text "perkiraanClosing",
  coalesce((select k.telepon from contacts k where k.client_id=v_prospek.client_id and k.telepon<>''
    and (k.inquiry_id=v_prospek.inquiry_id or (k.email<>'' and lower(k.email)=lower(v_prospek.email)))
    order by (k.inquiry_id=v_prospek.inquiry_id) desc nulls last, k.id desc limit 1), '') telepon,
  client_alamat "clientAlamat", client_kota "clientKota", client_bidang_usaha "clientBidangUsaha", client_situs_web "clientSitusWeb"
  from v_prospek`;

function buildLeadWhere(user, f = {}) {
  const w = ['dianonimkan_pada is null']; const p = [];
  if (user.peran === 'pic') { p.push(user.id); w.push(`pic_id=$${p.length}`); }
  if (f.q) { p.push(`%${f.q.toLowerCase()}%`); w.push(`(lower(nomor_tiket) like $${p.length} or lower(nama_instansi) like $${p.length} or lower(nama_kontak) like $${p.length} or lower(email) like $${p.length})`); }
  if (f.prio) { p.push(f.prio); w.push(`prioritas=$${p.length}`); }
  if (f.stage !== undefined && f.stage !== '' && f.stage !== null) { p.push(Number(f.stage)); w.push(`tahapan=$${p.length}`); }
  if (f.pic) { p.push(Number(f.pic)); w.push(`pic_id=$${p.length}`); }
  if (f.unassigned) { w.push('pic_id is null'); }
  if (f.kat) { p.push(f.kat); w.push(`kategori=$${p.length}`); }
  if (f.days) { p.push(f.days); w.push(`dibuat_pada >= now() - $${p.length}::int * interval '1 day'`); }
  if (f.hasil) { p.push(f.hasil); w.push(`hasil=$${p.length}`); }
  return { where: w.length ? ' where ' + w.join(' and ') : '', p };
}

async function enrich(rows, c) {
  if (!rows.length) return [];
  const lids = rows.map((r) => r.lid), iids = rows.map((r) => r.iid);
  const acts = await all(`select lead_id, id, epoch_ms(dibuat_pada) t, jenis, catatan cat, oleh "by", coalesce(epoch_ms(pengingat),0) rem, selesai done
    from activities where lead_id = any($1) order by id`, [lids], c);
  const hist = await all('select lead_id, epoch_ms(waktu) t, dari, ke, oleh "by" from stage_history where lead_id = any($1) order by id', [lids], c);
  const files = await all('select inquiry_id, id, nama_berkas nama, tipe, ukuran_kb kb, internal, oleh "by", epoch_ms(dibuat_pada) t from attachments where inquiry_id = any($1) order by id', [iids], c);
  const legal = await all('select inquiry_id, komponen, status, catatan, epoch_ms(diperbarui_pada) "diperbaruiPada" from legal_checklist where inquiry_id = any($1) order by id', [iids], c);
  const group = (arr, key) => arr.reduce((m, x) => { const k = x[key]; delete x[key]; (m[k] ||= []).push(x); return m; }, {});
  const A = group(acts, 'lead_id'), Hh = group(hist, 'lead_id'), Lg = group(legal, 'inquiry_id');
  const F = group(files, 'inquiry_id');
  return rows.map(({ lid, iid, kelompok, ...r }) => ({ ...r, acts: A[lid] || [], hist: Hh[lid] || [], file: F[iid]?.[0].nama || '', files: F[iid] || [], legal: Lg[iid] || [] }));
}

async function listLeads(user, f = {}, c) {
  const limit = Math.min(Math.max(Number(f.limit) || 20, 1), 100);
  const offset = Math.max(Number(f.offset) || 0, 0);
  const { where, p } = buildLeadWhere(user, f);
  const total = (await one('select count(*) c from v_prospek' + where, p, c)).c;
  const rows = await all(LEAD_SQL + where + ' order by dibuat_pada desc limit $' + (p.length + 1) + ' offset $' + (p.length + 2), [...p, limit, offset], c);
  return { total, limit, offset, items: await enrich(rows, c) };
}

/* PIC melihat semua prospek agar dashboard dan pipeline sama untuk semua akun. Pada prospek yang bukan
   miliknya, data pribadi klien dikosongkan di server. Aktivitas dan tugas tetap dikirim (baca saja) agar
   progres antar-PIC terlihat; email dan telepon klien di dalam catatannya disamarkan. */
function redactFor(user, l) {
  if (user.peran !== 'pic' || l.picId === user.id) return l;
  const rahasia = [l.email, l.telepon].filter(Boolean);
  const samarkan = (t) => rahasia.reduce((a, x) => a.replaceAll(x, '[disembunyikan]'), String(t || ''));
  return { ...l, nama: '', email: '', telepon: '', file: '', files: [], acts: l.acts.map((a) => ({ ...a, cat: samarkan(a.cat) })), legal: l.legal.map((x) => ({ ...x, catatan: '' })), terbatas: true };
}
async function leadsFor(user, c) {
  const rows = await all(LEAD_SQL + ' order by dibuat_pada desc', [], c);
  return (await enrich(rows, c)).map((l) => redactFor(user, l));
}
async function leadByNo(no, c) {
  const r = await one(LEAD_SQL + ' where nomor_tiket=$1 and dianonimkan_pada is null', [no], c);
  return r ? (await enrich([r], c))[0] : null;
}
const rawLead = (no, c) => one(`select l.id lid, l.pic_id, l.tahapan, l.respons_pertama, l.hasil, i.id iid, i.email, i.nama_kontak, i.nomor_tiket no
  from leads l join inquiries i on i.id=l.inquiry_id where i.nomor_tiket=$1 and i.dianonimkan_pada is null and i.dihapus_pada is null`, [no], c);

/* Penanda perubahan data untuk pembaruan otomatis CRM: berubah setiap ada catatan audit baru, kecuali
   aksi yang tidak mengubah data. Jumlah id ikut dihitung agar transaksi yang selesai belakangan tetap terdeteksi. */
const AKSI_BACA = ['Login', 'Login gagal', 'Detail prospek dibuka', 'Dokumen diunduh', 'Ekspor CSV'];
async function dataVersion(c) {
  const r = await one(`select coalesce(max(id),0)::text || '.' || coalesce(sum(id),0)::text v
    from (select id from audit_log where aksi <> all($1) order by id desc limit 50) x`, [AKSI_BACA], c);
  return r.v;
}

async function dashboard(user, days = 0, c) { // days: hanya prospek yang masuk N hari terakhir; 0 = semua
  const { where, p } = buildLeadWhere(user, { days });
  const base = 'from v_prospek' + where;
  const and = (cond) => where ? `${base} and ${cond}` : `${base} where ${cond}`;
  const summary = await one(`select count(*) total,
    count(*) filter (where tahapan=0) baru,
    count(*) filter (where tahapan=4) selesai,
    count(*) filter (where tahapan=4 and hasil='menang') menang,
    count(*) filter (where tahapan=4 and hasil='kalah') kalah,
    count(*) filter (where status_sla='Melewati SLA' and respons_pertama is null) melewati_sla,
    count(*) filter (where respons_pertama is not null and respons_pertama <= batas_sla) sla_terpenuhi,
    count(*) filter (where respons_pertama is not null) sudah_direspons,
    coalesce(sum(nilai_estimasi) filter (where hasil='menang'),0) nilai_menang,
    coalesce(sum(nilai_estimasi) filter (where tahapan<4),0) nilai_berjalan,
    count(*) filter (where tahapan<4 and nilai_estimasi is null) tanpa_nilai
    ${base}`, p, c);
  const funnel = await all(`select tahapan stage, count(*) c ${base} group by tahapan order by tahapan`, p, c);
  const byCat = await all(`select kategori kat, count(*) c ${base} group by kategori order by c desc`, p, c);
  const byPrio = await all(`select prioritas prio, count(*) c ${base} group by prioritas`, p, c);
  const closed = summary.menang + summary.kalah;
  const winRate = closed ? Math.round((summary.menang / closed) * 1000) / 10 : 0;
  const conversionByCat = await all(`select kategori kat, count(*) total,
    count(*) filter (where tahapan=4 and hasil='menang') menang,
    count(*) filter (where tahapan=4 and hasil='kalah') kalah
    ${base} group by kategori order by total desc, kat asc`, p, c);
  const topLoseReasons = await all(`select alasan_kalah alasan, count(*) c
    ${and("tahapan=4 and hasil='kalah' and alasan_kalah <> ''")} group by alasan_kalah order by c desc, alasan asc limit 10`, p, c);
  const byPic = await all(`select coalesce(pic_nama, 'Belum ditugaskan') pic, count(*) total,
    count(*) filter (where tahapan=4 and hasil='menang') menang,
    count(*) filter (where tahapan=4 and hasil='kalah') kalah,
    coalesce(sum(nilai_estimasi) filter (where hasil='menang'),0) nilai_menang
    ${base} group by coalesce(pic_nama, 'Belum ditugaskan') order by total desc, pic asc`, p, c);
  const bySource = await all(`select sumber src, count(*) total,
    count(*) filter (where tahapan=4 and hasil='menang') menang,
    count(*) filter (where tahapan=4 and hasil='kalah') kalah
    ${base} group by sumber order by total desc, src asc`, p, c);
  return { summary: { ...summary, winRate }, funnel, byCat, byPrio, conversionByCat, topLoseReasons, byPic, bySource };
}

async function remindersFor(user, c) {
  const p = [user.id];
  const own = user.peran === 'pic' ? 'and l.pic_id=$1' : 'and ($1::bigint is not null)';
  return all(`select a.id, a.lead_id "leadId", i.nomor_tiket no, c.nama_instansi instansi, a.jenis, a.catatan cat,
    epoch_ms(a.pengingat) rem, a.selesai done
    from activities a join leads l on l.id=a.lead_id join inquiries i on i.id=l.inquiry_id join clients c on c.id=i.client_id
    where a.pengingat is not null ${own}
    order by a.selesai asc, a.pengingat asc limit 200`, p, c);
}

async function notify(userId, n, c) {
  if (!userId) return;
  await query('insert into notifications(user_id,jenis,judul,isi,tiket) values($1,$2,$3,$4,$5)', [userId, n.jenis, n.judul.slice(0,160), String(n.isi||'').slice(0,500), n.tiket || ''], c);
}
async function notifyRole(peran, n, c) {
  const users = await all("select id from users where peran=$1 and aktif", [peran], c);
  for (const u of users) await notify(u.id, n, c);
}

async function listNotifications(userId, c) {
  return all(`select id, jenis, judul, isi, tiket, epoch_ms(dibuat_pada) t, epoch_ms(dibaca_pada) readAt
    from notifications where user_id=$1 order by dibaca_pada is null desc, id desc limit 50`, [userId], c);
}
async function markNotificationsRead(userId, c) {
  await query('update notifications set dibaca_pada=now() where user_id=$1 and dibaca_pada is null', [userId], c);
}

async function ticketMessages(inquiryId, c) {
  return all('select pengirim, isi, epoch_ms(dibuat_pada) waktu from ticket_messages where inquiry_id=$1 order by dibuat_pada, id', [inquiryId], c);
}
async function addTicketMessage(inquiryId, user, isi, c) {
  return one(`insert into ticket_messages(inquiry_id,user_id,pengirim,isi) values($1,$2,$3,$4)
    returning pengirim, isi, epoch_ms(dibuat_pada) waktu`, [inquiryId, user.id, user.nama, isi], c);
}

async function legalFor(no, c) {
  const r = await one('select id from inquiries where nomor_tiket=$1', [no], c);
  if (!r) return null;
  return all('select komponen, status, catatan, diperbarui_oleh "oleh", epoch_ms(diperbarui_pada) "pada" from legal_checklist where inquiry_id=$1 order by id', [r.id], c);
}
async function setLegal(no, items, user, cOuter) {
  const run = async (c) => {
    const r = await one('select i.id iid, i.nomor_tiket no from inquiries i where i.nomor_tiket=$1', [no], c);
    if (!r) throw Object.assign(new Error('Prospek tidak ditemukan.'), { status: 404 });
    if (!Array.isArray(items) || !items.length || items.length > LEGAL_COMPONENTS.length) {
      throw Object.assign(new Error('Daftar checklist tidak valid.'), { status: 400 });
    }
    for (const it of items) {
      if (!LEGAL_COMPONENTS.includes(it?.komponen) || !['lengkap', 'belum'].includes(it?.status)) {
        throw Object.assign(new Error('Komponen atau status checklist tidak valid.'), { status: 400 });
      }
      await query(`insert into legal_checklist(inquiry_id,komponen,status,catatan,diperbarui_oleh)
        values($1,$2,$3,$4,$5) on conflict(inquiry_id,komponen)
        do update set status=excluded.status, catatan=excluded.catatan, diperbarui_oleh=excluded.diperbarui_oleh`,
      [r.iid, it.komponen, it.status, safeText(it.catatan, 300), user.nama], c);
    }
    await audit(user.nama, 'Checklist legal diubah', items.map((x) => `${x.komponen}:${x.status}`).join(', ').slice(0, 300), r.no, c, user.id);
    return legalFor(r.no, c);
  };
  return cOuter ? run(cOuter) : tx(run);
}

async function contactsFor(clientId, c) {
  return all(`select id, client_id "clientId", inquiry_id "inquiryId", nama, jabatan, email, telepon, utama,
    epoch_ms(dibuat_pada) "dibuatPada", epoch_ms(diperbarui_pada) "diperbaruiPada"
    from contacts where client_id=$1 order by utama desc, id`, [clientId], c);
}
async function addContact(clientId, body, user, cOuter) {
  const run = async (c) => {
    const nama = safeText(body.nama, 100), jabatan = safeText(body.jabatan, 100), email = safeText(body.email, 120), telepon = cleanPhone(body.telepon);
    if (telepon === null) throw Object.assign(new Error('Nomor telepon tidak valid. Contoh: 0812 3456 7890.'), { status: 400 });
    if (!nama || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) {
      throw Object.assign(new Error('Nama kontak wajib diisi dan format email harus valid.'), { status: 400 });
    }
    const exists = await one('select id from clients where id=$1', [clientId], c);
    if (!exists) throw Object.assign(new Error('Klien tidak ditemukan.'), { status: 404 });
    const utama = body.utama === true || body.utama === 'true';
    if (utama) await query('update contacts set utama=false where client_id=$1 and utama', [clientId], c);
    const r = await one(`insert into contacts(client_id,nama,jabatan,email,telepon,utama) values($1,$2,$3,$4,$5,$6)
      returning id, client_id "clientId", nama, jabatan, email, telepon, utama, epoch_ms(dibuat_pada) "dibuatPada"`,
    [clientId, nama, jabatan, email, telepon, utama], c);
    await audit(user.nama, 'Kontak klien ditambahkan', `${nama} (klien ${clientId})`, '', c, user.id);
    return r;
  };
  return cOuter ? run(cOuter) : tx(run);
}

function normWeb(u) {
  let v = safeText(u, 200);
  if (!v || /\s/.test(v)) return '';
  if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
  try {
    const url = new URL(v);
    const host = url.hostname;
    const domain = /^(?:localhost|[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+)$/i.test(host);
    if (!['http:', 'https:'].includes(url.protocol) || !domain) return '';
    return url.toString().slice(0, 200);
  }
  catch { return ''; }
}
async function updateClient(id, body, user, cOuter) {
  const run = async (c) => {
    const cur = await one('select * from clients where id=$1', [id], c);
    if (!cur) throw Object.assign(new Error('Klien tidak ditemukan.'), { status: 404 });
    const nama = body.nama_instansi != null || body.namaInstansi != null ? safeText(body.nama_instansi ?? body.namaInstansi, 150) : cur.nama_instansi;
    const jenis = body.jenis_instansi != null || body.jenisInstansi != null ? safeText(body.jenis_instansi ?? body.jenisInstansi, 20) : cur.jenis_instansi;
    const alamat = body.alamat != null ? safeText(body.alamat, 200) : (cur.alamat || '');
    const kota = body.kota != null ? safeText(body.kota, 100) : (cur.kota || '');
    const bidang = body.bidang_usaha != null || body.bidangUsaha != null ? safeText(body.bidang_usaha ?? body.bidangUsaha, 120) : (cur.bidang_usaha || '');
    const situsRaw = body.situs_web ?? body.situsWeb;
    const situs = situsRaw != null ? (String(situsRaw).trim() === '' ? '' : normWeb(situsRaw)) : (cur.situs_web || '');
    if (!nama || !LISTS.jenis.includes(jenis)) throw Object.assign(new Error('Nama/jenis instansi tidak valid.'), { status: 400 });
    if (situsRaw != null && String(situsRaw).trim() !== '' && !situs) {
      throw Object.assign(new Error('Situs web tidak valid.'), { status: 400 });
    }
    const r = await one(`update clients set nama_instansi=$2, jenis_instansi=$3, alamat=$4, kota=$5, bidang_usaha=$6, situs_web=$7
      where id=$1 returning id, nama_instansi "namaInstansi", jenis_instansi "jenisInstansi", alamat, kota, bidang_usaha "bidangUsaha", situs_web "situsWeb"`,
      [id, nama, jenis, alamat, kota, bidang, situs], c);
    await audit(user.nama, 'Profil klien diperbarui', `${r.namaInstansi} (${r.jenisInstansi})`, '', c, user.id);
    return r;
  };
  return cOuter ? run(cOuter) : tx(run);
}

async function mergeClients(targetId, sourceId, user, cOuter) {
  if (!Number.isInteger(targetId) || !Number.isInteger(sourceId) || targetId === sourceId) {
    throw Object.assign(new Error('Klien sumber/target tidak valid.'), { status: 400 });
  }
  const run = async (c) => {
    const target = await one('select * from clients where id=$1', [targetId], c);
    const source = await one('select * from clients where id=$1', [sourceId], c);
    if (!target || !source) throw Object.assign(new Error('Klien tidak ditemukan.'), { status: 404 });
    await query('update inquiries set client_id=$1 where client_id=$2', [targetId, sourceId], c);
    await query('update contacts set client_id=$1 where client_id=$2', [targetId, sourceId], c);
    // kontak ganda digabung ke yang paling lama; nomor teleponnya ikut dipindah agar tidak hilang
    await query(`update contacts b set telepon=a.telepon from (
        select distinct on (lower(email)) lower(email) email, telepon from contacts
        where client_id=$1 and email<>'' and telepon<>'' order by lower(email), id desc) a
      where b.client_id=$1 and b.telepon='' and lower(b.email)=a.email`, [targetId], c);
    // dedupe kontak sederhana berdasarkan email/nama+telepon
    await query(`delete from contacts a using contacts b
      where a.client_id=$1 and b.client_id=$1 and a.id > b.id
      and ((a.email <> '' and lower(a.email)=lower(b.email)) or (a.email='' and b.email='' and lower(a.nama)=lower(b.nama) and a.telepon=b.telepon))`, [targetId], c);
    await query(`update clients set
      alamat = case when alamat='' then $2 else alamat end,
      kota = case when kota='' then $3 else kota end,
      bidang_usaha = case when bidang_usaha='' then $4 else bidang_usaha end,
      situs_web = case when situs_web='' then $5 else situs_web end
      where id=$1`, [targetId, source.alamat || '', source.kota || '', source.bidang_usaha || '', source.situs_web || ''], c);
    await query('delete from clients where id=$1', [sourceId], c);
    await audit(user.nama, 'Klien digabungkan', `sumber ${sourceId} -> target ${targetId}`, '', c, user.id);
    return { targetId, sourceId };
  };
  return cOuter ? run(cOuter) : tx(run);
}
async function removeContact(id, user, cOuter) {
  const run = async (c) => {
    const r = await one('delete from contacts where id=$1 returning id, client_id "clientId", nama', [id], c);
    if (!r) throw Object.assign(new Error('Kontak tidak ditemukan.'), { status: 404 });
    await audit(user.nama, 'Kontak klien dihapus', `${r.nama} (klien ${r.clientId})`, '', c, user.id);
    return r;
  };
  return cOuter ? run(cOuter) : tx(run);
}

async function anonymizeInquiry(no, mode, actor, alasan = '', userId = null, cOuter = null) {
  if (!['anonimkan', 'hapus'].includes(mode)) throw Object.assign(new Error('Mode tidak valid.'), { status: 400 });
  const run = async (c) => {
    const r = await one(`select i.id iid, i.nomor_tiket no, l.id lid
      from inquiries i join leads l on l.inquiry_id=i.id where i.nomor_tiket=$1`, [no], c);
    if (!r) throw Object.assign(new Error('Prospek tidak ditemukan.'), { status: 404 });
    if (r.no === '[dianonimkan]' || r.no === '[dihapus]') return;
    await query('delete from ticket_messages where inquiry_id=$1', [r.iid], c);
    await query('delete from contacts where inquiry_id=$1', [r.iid], c);
    await query('delete from attachments where inquiry_id=$1', [r.iid], c);
    await query('delete from activities where lead_id=$1', [r.lid], c);
    await query('delete from stage_history where lead_id=$1', [r.lid], c);
    await query('delete from notifications where tiket=$1', [r.no], c);
    await query("update outbox set kepada='[dianonimkan]', subjek='[dianonimkan]', isi='[isi email dihapus sesuai permintaan UU PDP]' where tiket=$1", [r.no], c);
    await query("update audit_log set rincian='[rincian dihapus sesuai permintaan UU PDP]' where tiket=$1", [r.no], c);
    await query(`update inquiries set nama_kontak='[dianonimkan]', email='[dianonimkan@invalid.local]',
      keterangan='[data pribadi dihapus]', jadwal='', volume=null, kode_hash=$2, kode_kedaluwarsa=now(),
      dianonimkan_pada=now(), retensi_catatan=$3${mode === 'hapus' ? ', dihapus_pada=now()' : ''}
      where id=$1`, [r.iid, sha(crypto.randomBytes(16).toString('hex')), safeText(alasan, 200)], c);
    await query('update leads set hasil=null, alasan_kalah=\'\', nilai_estimasi=null where id=$1', [r.lid], c);
    await audit(actor, mode === 'hapus' ? 'Data prospek dihapus' : 'Data prospek dianonimkan', safeText(alasan, 200) || r.no, r.no, c, userId);
  };
  return cOuter ? run(cOuter) : tx(run);
}
async function sweepRetention(days = RETENTION_DAYS) {
  // Dihitung sejak prospek ditutup (Won/Lost); prospek yang masih berjalan tidak tersentuh.
  // Data lama tanpa ditutup_pada memakai waktu perpindahan tahap terakhir.
  const rows = await all(`select i.nomor_tiket no from inquiries i join leads l on l.inquiry_id=i.id
    where i.dianonimkan_pada is null and i.dihapus_pada is null and l.tahapan=4
      and coalesce(l.ditutup_pada, (select max(h.waktu) from stage_history h where h.lead_id=l.id)) < now() - $1::int * interval '1 day'`, [days]);
  for (const r of rows) await anonymizeInquiry(r.no, 'anonimkan', 'Sistem retensi', `Retensi ${days} hari setelah selesai (UU PDP)`);
  return rows.length;
}

async function sweepDueReminders(c) {
  const rows = await all(`select a.id, i.nomor_tiket no, c.nama_instansi instansi, a.catatan cat, l.pic_id
    from activities a join leads l on l.id=a.lead_id join inquiries i on i.id=l.inquiry_id join clients c on c.id=i.client_id
    where a.pengingat is not null and not a.selesai and a.pengingat <= now() + interval '24 hours' and l.tahapan < 4`, [], c);
  for (const r of rows) {
    const judul = `Pengingat: ${r.no}`;
    const isi = `${r.instansi}: ${String(r.cat || '').slice(0, 120)}`;
    const targets = [];
    if (r.pic_id) targets.push(r.pic_id);
    const managers = await all("select id from users where peran='manajer' and aktif", [], c);
    for (const m of managers) if (!targets.includes(m.id)) targets.push(m.id);
    for (const uid of targets) {
      const exists = await one("select id from notifications where user_id=$1 and tiket=$2 and jenis='reminder' and judul=$3 and dibuat_pada > now() - interval '12 hours'", [uid, r.no, judul], c);
      if (!exists) await notify(uid, { jenis: 'reminder', judul, isi, tiket: r.no }, c);
    }
  }
}

// ---------- rate limit / login lock persisten (DB) ----------
async function throttleHit(key, max, windowMs, lockMs = 0) {
  const now = Date.now();
  const row = await one('select * from auth_throttle where kunci=$1', [key]);
  if (row && row.terkunci_sampai && new Date(row.terkunci_sampai).getTime() > now) return { limited: true, retryAfterMs: new Date(row.terkunci_sampai).getTime() - now };
  const fresh = !row || (now - new Date(row.jendela_mulai).getTime() > windowMs);
  const jumlah = fresh ? 1 : (row.jumlah + 1);
  const jendela = fresh ? ts(now) : row.jendela_mulai;
  const lockedUntil = (jumlah > max && lockMs > 0) ? ts(now + lockMs) : (row && row.terkunci_sampai && new Date(row.terkunci_sampai).getTime() > now ? row.terkunci_sampai : null);
  await query(`insert into auth_throttle(kunci,jumlah,jendela_mulai,terkunci_sampai) values($1,$2,$3,$4)
    on conflict(kunci) do update set jumlah=excluded.jumlah, jendela_mulai=excluded.jendela_mulai, terkunci_sampai=excluded.terkunci_sampai`, [key, jumlah, jendela, lockedUntil]);
  return { limited: jumlah > max, retryAfterMs: lockedUntil ? Math.max(0, new Date(lockedUntil).getTime() - now) : 0 };
}
async function throttleReset(key) { await query('delete from auth_throttle where kunci=$1', [key]); }

// ---------- email (SMTP bila diatur; selain itu dicatat di outbox) ----------
const transporter = process.env.SMTP_HOST ? nodemailer.createTransport({
  host: process.env.SMTP_HOST, port: +process.env.SMTP_PORT || 587, secure: process.env.SMTP_SECURE === 'true',
  connectionTimeout: 10e3, greetingTimeout: 10e3, socketTimeout: 15e3,
  auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
}) : null;
async function sendMail(to, subject, text, tiket = '', opt = {}) {
  let status = 'tersimpan (SMTP belum diatur)';
  // Alamat contoh (RFC 2606) dari data demo tidak pernah dikirimi email sungguhan.
  if (/\.(test|example|invalid|local|localhost)$/i.test(to)) status = 'dilewati (alamat contoh)';
  else if (transporter) {
    try { await transporter.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, replyTo: process.env.MAIL_REPLY_TO || undefined, subject, text, ...(opt.html ? { html: opt.html, attachments: lampiranLogo() } : {}) }); status = 'terkirim'; }
    catch (e) { status = 'gagal: ' + String(e.message).slice(0, 120); }
  }
  const stored = opt.sensitive ? '[isi disembunyikan karena mengandung informasi sensitif]' : String(text).slice(0, 5000);
  await query('insert into outbox(kepada,subjek,isi,status,tiket) values($1,$2,$3,$4,$5)', [to, subject.slice(0, 200), stored, status, tiket]);
  return status;
}

module.exports = {
  db, tx, ST, HASIL, HASIL_LABEL, LEGAL_COMPONENTS, STATUS_ACCESS_TTL_DAYS, RETENTION_DAYS, LISTS, KET_KEYS, KAT_KEYS, VOL_KEYS,
  categories, categoryByName, getCfg, setCfg, addWH, scoreOf, cleanPhone, jadwalError, dataVersion, sha, ts, safeText, newCaptcha, verifyCaptcha,
  audit, createInquiry, listLeads, leadsFor, redactFor, leadByNo, rawLead, dashboard, remindersFor, notify, notifyRole, listNotifications, markNotificationsRead,
  throttleHit, throttleReset, sweepDueReminders, sendMail, transporter, ticketMessages, addTicketMessage,
  legalFor, setLegal, contactsFor, addContact, removeContact, updateClient, mergeClients, anonymizeInquiry, sweepRetention,
};
