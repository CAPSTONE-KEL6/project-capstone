import { Container, ScrollReveal, Section, SectionHeading } from '../../../design-system/index.js';
import { STAGGER_SECONDS } from '../../../design-system/tokens/motion.js';
import { contact } from '../../../content/companyProfile.js';
import { INQUIRY_SECTION_ID } from '../../../content/siteNavigation.js';
import { CompanyContactList } from '../../../features/company-contact/CompanyContactList.jsx';
import { InquiryForm } from '../../../features/inquiry-form/InquiryForm.jsx';
import styles from './InquirySection.module.css';

/* Tujuan CTA "Ajukan Kebutuhan" dari semua halaman. Kontak langsung ada di samping formulir. */
export function InquirySection() {
  return (
    <Section id={INQUIRY_SECTION_ID} tone="paper" labelledBy="judul-inquiry">
      <Container className={styles.layout}>
        <div className={styles.request}>
          <SectionHeading id="judul-inquiry" title={contact.title} lead={contact.lead} />
          <ScrollReveal className={styles.formCard} delay={STAGGER_SECONDS}>
            <InquiryForm />
          </ScrollReveal>
        </div>

        <ScrollReveal
          as="aside"
          className={styles.contactPanel}
          delay={STAGGER_SECONDS * 2}
          aria-labelledby="judul-kontak"
        >
          <h3 id="judul-kontak" className={styles.contactTitle}>
            Hubungi Kami
          </h3>
          <CompanyContactList />
        </ScrollReveal>
      </Container>
    </Section>
  );
}
