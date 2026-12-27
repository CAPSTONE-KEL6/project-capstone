'use strict';
// Tampilan email ke klien. Memakai tabel dan style inline karena banyak aplikasi email mengabaikan CSS biasa.
const fs = require('fs');
const path = require('path');

const LOGO_CID = 'logo-ibb';
const ALAMAT = 'Permata Executive Office, Lantai 4, Jl. Casablanca RT.004/005, Menteng Dalam, Tebet, Jakarta Selatan 12870';
const FONT = 'font-family:Arial,Helvetica,sans-serif';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const baris = (v) => esc(v).replace(/\r?\n/g, '<br>');

/* Logo ikut dikirim di dalam email, jadi tetap tampil walaupun situs tidak bisa dibuka. */
let logo;
function lampiranLogo() {
  if (logo === undefined) {
    try { logo = fs.readFileSync(path.join(__dirname, 'public', 'logo-ibb.png')); } catch { logo = null; }
  }
  return logo ? [{ filename: 'logo-ibb.png', content: logo, cid: LOGO_CID, contentType: 'image/png', contentDisposition: 'inline' }] : [];
}

/**
 * Menyusun email berbentuk kartu. Semua isi berupa teks biasa dan di-escape di sini.
 * kotak: [{ label, nilai }], kutipan: isi pesan, tombol: { teks, url }, catatan: baris kecil di kaki email.
 */
function kartuEmail({ judul, paragraf = [], kotak = [], kutipan = '', tombol, penutup = [], catatan = '' }) {
  const p = (t) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6">${baris(t)}</p>`;
  const isiKotak = kotak.map((k, i) => `<tr><td style="padding:${i ? 0 : 16}px 18px 14px;${FONT};font-size:13px;line-height:1.5;color:#3b4f6b">${esc(k.label)}<br><b style="font-size:19px;color:#001f3f">${esc(k.nilai)}</b></td></tr>`).join('');
  return `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(judul)}</title></head>
<body style="margin:0;padding:0;background:#f6f7ed">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f7ed"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #dfe3d3;border-radius:18px;border-collapse:separate;overflow:hidden">
<tr><td style="padding:22px 28px;background:#001f3f;border-bottom:5px solid #dbe64c">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding:5px;background:#ffffff;border-radius:10px"><img src="cid:${LOGO_CID}" width="44" height="44" alt="IBB" style="display:block;border:0"></td>
<td style="padding-left:14px;${FONT};font-size:18px;font-weight:bold;color:#ffffff">PT Indo Buana Berkah</td>
</tr></table></td></tr>
<tr><td style="padding:28px 28px 16px;${FONT};color:#001f3f">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3">${esc(judul)}</h1>
${paragraf.map(p).join('\n')}
${kutipan ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px"><tr><td style="padding:14px 18px;background:#f6f7ed;border-left:4px solid #74c365;${FONT};font-size:15px;line-height:1.6;color:#001f3f">${baris(kutipan)}</td></tr></table>` : ''}
${isiKotak ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;background:#edf4e6;border-radius:12px">${isiKotak}</table>` : ''}
${tombol ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px"><tr><td style="background:#74c365;border-radius:999px"><a href="${esc(tombol.url)}" style="display:inline-block;padding:13px 26px;${FONT};font-size:15px;font-weight:bold;color:#001f3f;text-decoration:none">${esc(tombol.teks)}</a></td></tr></table>` : ''}
${penutup.map(p).join('\n')}
</td></tr>
<tr><td style="padding:18px 28px;background:#f6f7ed;border-top:1px solid #dfe3d3;${FONT};font-size:12px;line-height:1.6;color:#3b4f6b">${catatan ? esc(catatan) + '<br>' : ''}${esc(ALAMAT)}</td></tr>
</table></td></tr></table></body></html>`;
}

module.exports = { kartuEmail, lampiranLogo };
