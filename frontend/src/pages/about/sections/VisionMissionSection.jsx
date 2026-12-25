import { Container, ScrollReveal, Section } from '../../../design-system/index.js';
import { about } from '../../../content/companyProfile.js';
import styles from './VisionMissionSection.module.css';

/* Panel biru ke hijau: visi berhuruf besar di kiri, tiga misi bernomor di kanan. */
export function VisionMissionSection() {
  return (
    <Section labelledBy="judul-visi-misi">
      <Container>
        <div className={styles.panel}>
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
              <dd>
                <ol className={styles.missions}>
                  {about.missions.map((mission) => (
                    <li key={mission}>{mission}</li>
                  ))}
                </ol>
              </dd>
            </div>
          </ScrollReveal>
          <ScrollReveal className={styles.collaboration}>
            <p className={styles.collaborationTitle}>{about.collaboration.title}</p>
            <p>{about.collaboration.text}</p>
          </ScrollReveal>
        </div>
      </Container>
    </Section>
  );
}
