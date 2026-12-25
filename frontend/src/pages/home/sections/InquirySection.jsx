import { Container, InteractiveGrid, ScrollReveal, Section, SectionHeading, Tray } from '../../../design-system/index.js';
import { STAGGER_SECONDS } from '../../../design-system/tokens/motion.js';
import { closingCallToAction } from '../../../content/companyProfile.js';
import { INQUIRY_SECTION_ID } from '../../../content/siteNavigation.js';
import { CompanyContactList } from '../../../features/company-contact/CompanyContactList.jsx';
import { InquiryForm } from '../../../features/inquiry-form/InquiryForm.jsx';
import styles from './InquirySection.module.css';

/* Ajakan penutup beranda sekaligus tujuan CTA "Ajukan Kebutuhan" dari semua halaman. Kontak langsung di samping formulir. */
export function InquirySection() {
  return (
    <Section id={INQUIRY_SECTION_ID} labelledBy="judul-inquiry">
      <Container className={styles.layout}>
        <div className={styles.request}>
          <SectionHeading
            id="judul-inquiry"
            title={closingCallToAction.title}
            lead={closingCallToAction.lead}
          />
          <ScrollReveal delay={STAGGER_SECONDS}>
            <Tray faceClassName={styles.formCard}>
              <InquiryForm />
            </Tray>
          </ScrollReveal>
        </div>

        <ScrollReveal
          as="aside"
          className={styles.contactPanel}
          delay={STAGGER_SECONDS * 2}
          aria-labelledby="judul-kontak"
        >
          <InteractiveGrid />
          <h3 id="judul-kontak" className={styles.contactTitle}>
            Hubungi Kami
          </h3>
          <CompanyContactList />
        </ScrollReveal>
      </Container>
    </Section>
  );
}
