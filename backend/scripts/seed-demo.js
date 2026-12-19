'use strict';
// Mengisi data contoh agar dashboard terlihat hidup. JANGAN dijalankan pada data produksi.
// Membuat akun Owner, Manajer, 2 PIC (password acak dicetak di terminal) dan 10 prospek contoh.
const bcrypt = require('bcryptjs'), crypto = require('crypto');
const L = require('../lib');
const { createInquiry, ST, ts } = L;
const { one, query, migrate, pool } = L.db;

(async () => {
  await migrate();
  if ((await one('select count(*) c from inquiries')).c > 0) { console.error('Basis data sudah berisi inquiry. Hentikan.'); process.exit(1); }
  const pw = () => crypto.randomBytes(8).toString('base64url');
  const addUser = async (nama, email, peran) => {
    const p = pw();
    const r = await one(`insert into users(nama,email,password_hash,peran) values($1,$2,$3,$4)
      on conflict(email) do nothing returning id`, [nama, email, bcrypt.hashSync(p, 10), peran]);
    if (r) console.log(`${peran.padEnd(7)} ${email} / ${p}`);
    else console.log(`${peran.padEnd(7)} ${email} (sudah ada, password tidak diubah)`);
    return r ? r.id : (await one('select id from users where email=$1', [email])).id;
  };
  await addUser('Owner IBB', 'admin@indobuanaberkah.local', 'admin');
  await addUser('Manajer', 'manajer@contoh.local', 'manajer');
  const pics = [];
  for (const [n, e] of [['Rina', 'rina@contoh.local'], ['Dimas', 'dimas@contoh.local']]) pics.push({ id: await addUser(n, e, 'pic'), n });

  const DAY = 864e5, HR = 36e5, now = Date.now(), LONG = 'Kebutuhan sistem terintegrasi untuk kantor pusat dan seluruh cabang dengan target implementasi yang jelas dan jadwal bertahap, termasuk pelatihan pengguna dan dukungan setelah serah terima.';
  const R = [['PT Pupuk Contoh', 'BUMN', 'Pengembangan Perangkat Lunak', 'Dalam 1 bulan', 'Di atas Rp500 juta', 1, 3, 3, 0, 'Email'], ['PT Kartu Nusantara', 'Swasta', 'Kartu dan Chip Uang Elektronik', '1 sampai 3 bulan', 'Di atas Rp500 juta', 1, 9, 4, 1, 'WhatsApp'], ['BUMN Energi Contoh', 'BUMN', 'IT Professional Staffing', 'Dalam 1 bulan', 'Di atas Rp500 juta', 1, 14, 4, 0, 'Email'], ['PT Retail Contoh', 'Swasta', 'Pengadaan Hardware & Software', '1 sampai 3 bulan', 'Rp100 juta sampai Rp500 juta', 1, 16, 2, 1, 'Formulir web'], ['BUMD Air Contoh', 'BUMD', 'Solusi IoT', '1 sampai 3 bulan', '', 1, 21, 4, 0, 'Telepon'], ['PT Manufaktur Contoh', 'Swasta', 'Networking & Security', '1 sampai 3 bulan', 'Rp100 juta sampai Rp500 juta', 1, 37, 3, 0, 'Referral'], ['BUMD Energi Contoh', 'BUMD', 'IT Infrastructure', 'Lebih dari 3 bulan', 'Di bawah Rp100 juta', 0, 44, 4, 0, 'Email'], ['PT Distribusi Contoh', 'Swasta', 'Produk Prabayar', '1 sampai 3 bulan', 'Di bawah Rp100 juta', 0, 52, 4, 1, 'WhatsApp'], ['BUMN Perbankan Contoh', 'BUMN', 'Pengembangan Perangkat Lunak', 'Dalam 1 bulan', 'Di atas Rp500 juta', 1, 0.3, 0, null, 'Formulir web'], ['PT Properti Contoh', 'Swasta', 'Solusi IoT', '1 sampai 3 bulan', '', 0, 1.2, 0, null, 'WhatsApp']];
  for (const [i, r] of R.entries()) {
    const at = now - r[6] * DAY - (i % 4) * HR, pic = r[8] === null ? null : pics[r[8]];
    const x = await createInquiry({ nama: 'Narahubung ' + (i + 1), email: `kontak${i + 1}@contoh.co.id`, instansi: r[0], jenis: r[1], kat: r[2], tgt: r[3], ang: r[4], ket: r[5] ? LONG : 'Kebutuhan singkat.', sumber: r[9] }, null, 'Seed', { at, picId: pic && pic.id });
    if (!pic) continue;
    const first = at + (1 + (i * 7) % 9) * HR * 0.9;
    await query('update leads set respons_pertama=$1 where id=$2', [ts(first), x.leadId]);
    await query('insert into activities(lead_id,user_id,oleh,jenis,catatan,pengingat,dibuat_pada) values($1,$2,$3,$4,$5,$6,$7)',
      [x.leadId, pic.id, pic.n, 'Email', 'Menghubungi calon klien dan mengirim ringkasan layanan.', i % 3 === 0 && r[7] < 4 ? ts(now + (i % 2 ? -1 : 1) * DAY * 0.5) : null, ts(first)]);
    let t = at, cur = 0;
    for (let k = 1; k <= r[7]; k++) {
      t = Math.min(now - HR, t + (1 + (i + k) % 3) * DAY * 0.7);
      await query('insert into stage_history(lead_id,dari,ke,oleh,waktu) values($1,$2,$3,$4,$5)', [x.leadId, ST[cur], ST[k], pic.n, ts(t)]);
      cur = k;
    }
    await query('update leads set tahapan=$1 where id=$2', [cur, x.leadId]);
  }
  console.log('Data contoh dimuat (' + R.length + ' prospek). Catat password di atas sekarang.');
  await pool.end();
})().catch((e) => { console.error('Gagal:', e.message); process.exit(1); });
