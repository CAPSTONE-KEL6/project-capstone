import {
  FactList,
  FeatureCard,
  Grid,
  MediaSplit,
  PartnerLogoMarquee,
  ProcessSteps,
  SectionHeading,
  ServiceCard,
  Stack,
  TextLink,
} from '../../../design-system/index.js';
import { about, partners } from '../../../content/companyProfile.js';
import { companyFacts } from '../../../content/companyFacts.js';
import { procurementSteps, products } from '../../../content/productCatalog.js';
import { services } from '../../../content/serviceCatalog.js';
import { pagePaths } from '../../../content/siteNavigation.js';
import { GuideExampleLabel } from '../GuideExampleLabel.jsx';
import styles from '../DesignSystemPage.module.css';

const [tapCash] = products;
const [introParagraph] = about.paragraphs;
const SAMPLE_SERVICES = services.slice(0, 3);

/* Pola isi section, masing-masing dengan konten asli situs. */
export function ContentPatternGuideSection() {
  return (
    <section id="pola-isi" className={styles.topic} aria-labelledby="judul-pola-isi">
      <Stack gap="heading">
        <SectionHeading
          id="judul-pola-isi"
          title="Pola isi section"
          lead="Satu pola per section. Pola dipilih dari isinya: daftar setara memakai grid kartu, satu cerita memakai split, angka nyata memakai blok fakta."
        />
        <GuideExampleLabel name="Grid cards-3 + ServiceCard" rule="Kartu setara bernomor, tanpa ikon. Sorot menebalkan garis ke navy; seluruh kartu satu tautan." />
        <Grid as="ul" role="list" layout="cards-3" isStaggered>
          {SAMPLE_SERVICES.map((service, index) => (
            <li key={service.id}>
              <ServiceCard
                id={`contoh-${service.id}`}
                number={String(index + 1).padStart(2, '0')}
                title={service.title}
                description={service.summary}
                to={`${pagePaths.services}#${service.id}`}
                linkLabel="Lihat detail layanan"
              />
            </li>
          ))}
        </Grid>
        <GuideExampleLabel name="FeatureCard layout=horizontal" rule="Kartu produk: foto kiri, teks kanan; berselang-seling di halaman detail dengan isReversed." />
        <FeatureCard
          id="contoh-kartu-produk"
          layout="horizontal"
          image={tapCash.image}
          eyebrow={`01 · ${tapCash.category}`}
          title={tapCash.name}
          description={tapCash.summary}
          tags={tapCash.uses}
        />
        <GuideExampleLabel name="MediaSplit" rule="Foto 7 kolom + teks 5 kolom, teks di tengah vertikal. Satu tautan ke halaman detail." />
        <MediaSplit image={about.image}>
          <h3 className={styles.demoHeading}>{about.title}</h3>
          <p className={styles.muted}>{introParagraph}</p>
          <TextLink to={pagePaths.about} hasArrow>
            Profil lengkap
          </TextLink>
        </MediaSplit>
        <GuideExampleLabel name="FactList + CountUp" rule="Hanya fakta yang bisa dihitung dari data situs. Angka menghitung naik sekali saat terlihat." />
        <FactList facts={companyFacts} />
        <GuideExampleLabel name="PartnerLogoMarquee" rule="Logo resmi mitra, abu-abu lalu berwarna saat disorot. Bergulir pelan, berhenti saat disorot atau dijeda." />
        <PartnerLogoMarquee partners={partners} label="Contoh logo mitra" />
        <GuideExampleLabel name="ProcessSteps" rule="Langkah nyata sesuai proses; garis tergambar mengikuti scroll." />
        <ProcessSteps steps={procurementSteps} label="Contoh alur kebutuhan" />
      </Stack>
    </section>
  );
}
