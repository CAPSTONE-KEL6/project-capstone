import { Container, ScrollReveal, Section } from '../../../design-system/index.js';
import { about } from '../../../content/companyProfile.js';
import styles from './VisionMissionSection.module.css';

/* Visi dan misi berdampingan dengan huruf besar: dua kalimat inilah inti halaman. */
export function VisionMissionSection() {
  return (
    <Section tone="navy" labelledBy="judul-visi-misi">
      <Container className={styles.layout}>
        <h2 id="judul-visi-misi" className="visually-hidden">
          Visi dan misi
        </h2>
        <ScrollReveal as="dl" staggerChildren className={styles.principles}>
          <div className={styles.principle}>
            <dt className={styles.label}>Visi</dt>
            <dd className={styles.statement}>{about.vision}</dd>
          </div>
          <div className={styles.principle}>
            <dt className={styles.label}>Misi</dt>
            <dd className={styles.statement}>{about.mission}</dd>
          </div>
        </ScrollReveal>
        <ScrollReveal className={styles.collaboration}>
          <p className={styles.collaborationTitle}>{about.collaboration.title}</p>
          <p>{about.collaboration.text}</p>
        </ScrollReveal>
      </Container>
    </Section>
  );
}
