import { Grid, joinClassNames, SectionHeading, Stack } from '../../../design-system/index.js';
import styles from '../DesignSystemPage.module.css';

const TWELVE_COLUMNS = Array.from({ length: 12 }, (_, index) => index + 1);

const GRID_PRESETS = [
  { layout: 'split-5-7', cells: ['Teks 5', 'Visual 7'], use: 'Split teks + foto (MediaSplit, hero beranda 7/5)' },
  { layout: 'split-6-6', cells: ['6', '6'], use: 'Dua blok setara: visi dan misi' },
  { layout: 'cards-3', cells: ['4', '4', '4'], use: 'Kartu layanan (6 kartu = 2 baris)' },
  { layout: 'cards-4', cells: ['3', '3', '3', '3'], use: 'Logo mitra, fakta' },
  { layout: 'aside-3-9', cells: ['Daftar isi 3', 'Isi 9'], use: 'Halaman panjang dengan daftar isi menempel (/layanan)' },
];

const SECTION_TONES = [
  { className: styles.toneWhite, name: 'Section tone="white"', use: 'Bawaan untuk isi utama. Dua section putih berurutan dipisah hasDivider.' },
  { className: styles.tonePaper, name: 'Section tone="paper"', use: 'Abu lembut untuk blok kerja: daftar kartu foto, formulir, kontak.' },
  { className: styles.toneNavy, name: 'Section tone="navy"', use: 'Pernyataan singkat berhuruf besar (visi-misi). Satu per halaman.' },
];

export function LayoutGuideSection() {
  return (
    <section id="tata-letak" className={styles.topic} aria-labelledby="judul-tata-letak">
      <Stack gap="heading">
        <SectionHeading
          id="judul-tata-letak"
          title="Tata letak"
          lead="Satu margin: semua isi berdiri di tepi container yang sama (lebar isi 1280 px, gutter 16 px di ponsel sampai 80 px di 1440 px). Grid 12 kolom aktif mulai 1024 px, hanya lewat preset Grid. Satu skala jarak kelipatan 8: 8 di dalam kelompok, 24 antar kelompok, 88 atas dan 56 bawah di setiap section. Padding kartu sama di empat sisi. Tombol 48 px (besar 56 px, navbar 44 px), jarak antar tombol 8 px. Judul section rata kiri."
        />
        <div className={joinClassNames(styles.gridDemo, styles.twelveColumns)} aria-label="Dua belas kolom grid">
          {TWELVE_COLUMNS.map((column) => (
            <span key={column}>{column}</span>
          ))}
        </div>
        <ul role="list" className={styles.tokenList}>
          {GRID_PRESETS.map((preset) => (
            <li key={preset.layout} className={styles.tokenRow}>
              <Stack gap="tight">
                <code className={styles.tokenName}>{`<Grid layout="${preset.layout}">`}</code>
                <span className={styles.muted}>{preset.use}</span>
              </Stack>
              <Grid layout={preset.layout} className={styles.gridDemo}>
                {preset.cells.map((cell, index) => (
                  <span key={`${preset.layout}-${index}`}>{cell}</span>
                ))}
              </Grid>
            </li>
          ))}
        </ul>
        <Stack gap="tight">
          <code className={styles.tokenName}>{'<Stack gap="tight | default | loose | heading">'}</code>
          <p className={styles.muted}>
            Susunan vertikal. Urutan di setiap section: Section, Container, Stack gap="heading" berisi SectionHeading
            lalu isi.
          </p>
        </Stack>
        <Grid layout="cards-3">
          {SECTION_TONES.map((tone) => (
            <div key={tone.name} className={joinClassNames(styles.toneSample, tone.className)}>
              <Stack gap="tight">
                <code className={styles.tokenName}>{tone.name}</code>
                <span>{tone.use}</span>
              </Stack>
            </div>
          ))}
        </Grid>
      </Stack>
    </section>
  );
}
