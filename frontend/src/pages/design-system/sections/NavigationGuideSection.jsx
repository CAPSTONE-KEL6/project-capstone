import { SectionHeading, Stack } from '../../../design-system/index.js';
import { GuideExampleLabel } from '../GuideExampleLabel.jsx';
import styles from '../DesignSystemPage.module.css';

const NAVIGATION_RULES = [
  {
    name: 'Mega menu (Produk, Layanan)',
    rule: 'Terbuka saat kursor masuk, saat tombol diklik, atau dengan Enter/Spasi. Kiri: daftar item (judul + satu baris dari konten asli). Kanan: satu kartu unggulan bergambar. Selama terbuka, halaman di belakang dikunci (tanpa lompatan lebar scrollbar) dan diberi lapisan navy tipis; klik lapisan, Escape (fokus kembali ke tombol), kursor keluar (jeda 160 ms), atau pindah halaman menutupnya.',
  },
  {
    name: 'Kapsul saat scroll',
    rule: 'Sepanjang 160 px scroll pertama header menyusut dari selebar layar menjadi kapsul kaca di tengah atas (lebar maks 1152 px, tinggi 56 px; header penuh setinggi 80 px). Teks berganti navy setelah 80 px agar selalu terbaca. Mega menu tetap bekerja di dalam kapsul.',
  },
  {
    name: 'Ponsel dan tablet (di bawah 1280 px)',
    rule: 'Tombol Menu membuka lembar; Produk dan Layanan menjadi akordeon. Scroll halaman dikunci selama lembar terbuka. Escape menutup lembar dan mengembalikan fokus ke tombol Menu.',
  },
  {
    name: 'Isi header',
    rule: 'Logo, empat menu, dua jalur utilitas (Cek Status Tiket, Login Staf), satu tombol utama Ajukan Kebutuhan. Tidak ada tautan lain.',
  },
];

/* Navigasi utama tampil hidup di atas halaman ini; bagian ini mencatat aturannya. */
export function NavigationGuideSection() {
  return (
    <section id="navigasi" className={styles.topic} aria-labelledby="judul-navigasi">
      <Stack gap="heading">
        <SectionHeading
          id="judul-navigasi"
          title="Navigasi"
          lead="Header di atas halaman ini adalah contohnya: arahkan kursor ke Produk atau Layanan, lalu scroll untuk melihat kapsul."
        />
        <Stack gap="default">
          {NAVIGATION_RULES.map((item) => (
            <GuideExampleLabel key={item.name} name={item.name} rule={item.rule} />
          ))}
        </Stack>
      </Stack>
    </section>
  );
}
