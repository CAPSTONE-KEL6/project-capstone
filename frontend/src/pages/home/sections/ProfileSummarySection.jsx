import { Button, Container, CountUp, ScrollReveal, Section, SectionHeading } from '../../../design-system/index.js';
import { about, company, partners } from '../../../content/companyProfile.js';
import { products } from '../../../content/productCatalog.js';
import { services } from '../../../content/serviceCatalog.js';
import { pagePaths } from '../../../content/siteNavigation.js';
import styles from './ProfileSummarySection.module.css';

/* Hanya angka yang dihitung dari data situs. */
const facts = [
  { label: 'Tahun berdiri', value: company.foundedYear, countFrom: company.foundedYear - 20 },
  { label: 'Layanan TI', value: services.length },
  { label: 'Produk', value: products.length },
  { label: 'Mitra', value: partners.length },
];

/* Profil singkat di kiri dan foto di kanan; cerita lengkap di /tentang-kami. */
export function ProfileSummarySection() {
  return (
    <Section id="tentang" labelledBy="judul-tentang">
      <Container className={styles.layout}>
        <div>
          <SectionHeading
            id="judul-tentang"
            title={about.title}
            lead={about.paragraphs[0]}
          />
          <dl className={styles.facts}>
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>
                  <CountUp value={fact.value} from={fact.countFrom} />
                </dd>
              </div>
            ))}
          </dl>
          <Button variant="secondary" to={pagePaths.about}>
            Profil lengkap
          </Button>
        </div>
        <ScrollReveal>
          <img
            className={styles.image}
            src={about.image.src}
            width={about.image.width}
            height={about.image.height}
            alt={about.image.alt}
            loading="lazy"
          />
        </ScrollReveal>
      </Container>
    </Section>
  );
}
