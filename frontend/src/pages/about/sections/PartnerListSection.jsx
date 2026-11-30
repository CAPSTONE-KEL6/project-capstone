import { Container, PartnerLogo, ScrollReveal, Section, SectionHeading } from '../../../design-system/index.js';
import { partners } from '../../../content/companyProfile.js';
import { PARTNERS_SECTION_ID } from '../../../content/siteNavigation.js';
import styles from './PartnerListSection.module.css';

/* Logo mitra sebagai grid statis (bukan marquee) agar mudah dibaca dan dibandingkan di halaman profil. */
export function PartnerListSection() {
  return (
    <Section id={PARTNERS_SECTION_ID} tone="white" labelledBy="judul-daftar-mitra">
      <Container className={styles.layout}>
        <SectionHeading id="judul-daftar-mitra" title="Dipercaya Oleh" />
        <ScrollReveal as="ul" role="list" staggerChildren className={styles.partnerGrid}>
          {partners.map((partner) => (
            <li key={partner.name}>
              <PartnerLogo className={styles.partner} name={partner.name} logo={partner.logo} />
            </li>
          ))}
        </ScrollReveal>
      </Container>
    </Section>
  );
}
