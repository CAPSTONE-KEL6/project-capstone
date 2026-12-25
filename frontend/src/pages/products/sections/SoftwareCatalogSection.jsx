import { Container, ScrollReveal, Section, SectionHeading } from '../../../design-system/index.js';
import { softwareCatalog } from '../../../content/productCatalog.js';
import { SOFTWARE_SECTION_ID } from '../../../content/siteNavigation.js';
import styles from './SoftwareCatalogSection.module.css';

/* Satu daftar tanpa foto sampai ada gambar resmi aplikasinya. */
export function SoftwareCatalogSection() {
  return (
    <Section id={SOFTWARE_SECTION_ID} labelledBy="judul-katalog-software">
      <Container className={styles.layout}>
        <SectionHeading id="judul-katalog-software" title={softwareCatalog.title} lead={softwareCatalog.lead} />
        <ScrollReveal as="ul" role="list" staggerChildren className={styles.list}>
          {softwareCatalog.items.map((item) => (
            <li key={item.id} className={styles.item}>
              <h3 className={styles.title}>{item.name}</h3>
              <p>{item.description}</p>
            </li>
          ))}
        </ScrollReveal>
      </Container>
    </Section>
  );
}
