import { Container, ScrollReveal, Section, SectionHeading } from '../../../design-system/index.js';
import { staffingDetail } from '../../../content/serviceCatalog.js';
import styles from './StaffingDetailSection.module.css';

/* Outsourcing perlu rincian lebih dari layanan lain: penjelasan di kiri, empat rincian di kanan. */
export function StaffingDetailSection() {
  return (
    <Section tone="blue" labelledBy="judul-outsourcing">
      <Container className={styles.layout}>
        <SectionHeading id="judul-outsourcing" title={staffingDetail.title} lead={staffingDetail.lead} />
        <ScrollReveal as="dl" staggerChildren className={styles.groups}>
          {staffingDetail.groups.map((group) => (
            <div key={group.id} className={styles.group}>
              <dt className={styles.title}>{group.title}</dt>
              {group.items.map((item) => (
                <dd key={item}>{item}</dd>
              ))}
            </div>
          ))}
        </ScrollReveal>
      </Container>
    </Section>
  );
}
