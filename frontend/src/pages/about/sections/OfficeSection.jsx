import { Container, ScrollReveal, Section, SectionHeading } from '../../../design-system/index.js';
import { contact } from '../../../content/companyProfile.js';
import { OFFICE_SECTION_ID } from '../../../content/siteNavigation.js';
import { CompanyContactList } from '../../../features/company-contact/CompanyContactList.jsx';
import styles from './OfficeSection.module.css';

export function OfficeSection() {
  return (
    <Section id={OFFICE_SECTION_ID} tone="white" hasDivider labelledBy="judul-kantor">
      <Container className={styles.layout}>
        <SectionHeading id="judul-kantor" title={contact.title} lead={contact.lead} />
        <ScrollReveal className={styles.details}>
          <CompanyContactList />
        </ScrollReveal>
      </Container>
    </Section>
  );
}
