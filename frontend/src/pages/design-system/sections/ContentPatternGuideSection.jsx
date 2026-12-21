import {
  Accordion,
  FactList,
  FeatureCard,
  Grid,
  MediaSplit,
  MediaTile,
  NumberedList,
  PartnerLogo,
  ProcessSteps,
  ScrollScaleImage,
  SectionHeading,
  Stack,
  TextLink,
} from '../../../design-system/index.js';
import { about, partners } from '../../../content/companyProfile.js';
import { companyFacts } from '../../../content/companyFacts.js';
import { frequentQuestions } from '../../../content/frequentQuestions.js';
import { inquiryProcess } from '../../../content/inquiryProcess.js';
import { procurementSteps, products } from '../../../content/productCatalog.js';
import { pagePaths } from '../../../content/siteNavigation.js';
import { GuideExampleLabel } from '../GuideExampleLabel.jsx';
import styles from '../DesignSystemPage.module.css';

const [tapCash] = products;
const [introParagraph] = about.paragraphs;

/* Pola isi section, masing-masing dengan konten asli situs. Beranda memakai gambar lebih banyak dari teks. */
export function ContentPatternGuideSection() {
  return (
    <section id="pola-isi" className={styles.topic} aria-labelledby="judul-pola-isi">
      <Stack gap="heading">
        <SectionHeading
          id="judul-pola-isi"
          title="Pola isi section"
          lead="Judul pendek, paling banyak satu baris pengantar, sisanya gambar. Penjelasan panjang ada di halaman detail."
        />
        <GuideExampleLabel
          name="MediaTile (dan HorizontalGallery di beranda)"
          rule="Ubin foto besar dengan nama dan satu kata keterangan; foto terbuka dari bawah saat masuk layar. Di beranda, ubin layanan berada di galeri yang ter-pin dan bergeser ke samping saat di-scroll (layar 1024 px ke atas)."
        />
        <Grid as="ul" role="list" layout="cards-3" aria-label="Contoh ubin produk">
          {products.map((product) => (
            <li key={product.id}>
              <MediaTile image={product.image} title={product.name} meta={product.category} to={pagePaths.products} />
            </li>
          ))}
        </Grid>
        <GuideExampleLabel name="ScrollScaleImage" rule="Foto lebar yang membesar dari 90% ke 100% mengikuti scroll. Satu per halaman." />
        <ScrollScaleImage image={about.image} />
        <GuideExampleLabel name="PartnerLogo (grid statis)" rule="Logo resmi mitra, abu-abu lalu berwarna saat disorot. Statis, tanpa marquee; muncul halus sekali saat masuk layar." />
        <Grid as="ul" role="list" layout="cards-4" isStaggered aria-label="Contoh logo mitra">
          {partners.map((partner) => (
            <li key={partner.name}>
              <PartnerLogo className={styles.partnerTile} name={partner.name} logo={partner.logo} />
            </li>
          ))}
        </Grid>
        <GuideExampleLabel name="NumberedList" rule="Hanya untuk urutan sungguhan. Nomor tiket contoh tampil dalam huruf mono (ciri khas, khusus tempat terkait tiket)." />
        <NumberedList items={inquiryProcess.steps} label="Contoh alur setelah mengirim" />
        <GuideExampleLabel name="Accordion" rule="Tanya-jawab: hanya pertanyaan yang jawabannya fakta sistem." />
        <Accordion items={frequentQuestions.slice(0, 2)} headingLevel="h3" />
        <GuideExampleLabel name="FeatureCard, MediaSplit, FactList, ProcessSteps" rule="Pola halaman detail (Produk, Tentang Kami): kartu foto + teks, split foto 7 + teks 5, fakta, alur produk." />
        <FeatureCard
          id="contoh-kartu-produk"
          layout="horizontal"
          image={tapCash.image}
          eyebrow={tapCash.category}
          title={tapCash.name}
          description={tapCash.summary}
          tags={tapCash.uses}
        />
        <MediaSplit image={about.image}>
          <h3 className={styles.demoHeading}>{about.title}</h3>
          <p className={styles.muted}>{introParagraph}</p>
          <TextLink to={pagePaths.about} hasArrow>
            Profil lengkap
          </TextLink>
        </MediaSplit>
        <FactList facts={companyFacts} />
        <ProcessSteps steps={procurementSteps} label="Contoh alur kebutuhan" />
      </Stack>
    </section>
  );
}
