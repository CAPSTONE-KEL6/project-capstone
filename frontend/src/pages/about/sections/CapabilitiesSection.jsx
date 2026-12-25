import { Container, Grid, Section, SectionHeading, Stack } from '../../../design-system/index.js';
import { about } from '../../../content/companyProfile.js';
import styles from './CapabilitiesSection.module.css';

/* Tiga fokus usaha sebagai blok berwarna. */
export function CapabilitiesSection() {
  const { title, lead, focusAreas, otherActivities } = about.capabilities;

  return (
    <Section labelledBy="judul-kompetensi">
      <Container>
        <Stack gap="heading">
          <SectionHeading id="judul-kompetensi" title={title} lead={lead} />
          <Grid as="ul" role="list" layout="cards-3" isStaggered aria-label="Kompetensi">
            {focusAreas.map((area) => (
              <li key={area.id} className={styles.card}>
                <h3 className={styles.cardTitle}>{area.title}</h3>
                <p>{area.description}</p>
              </li>
            ))}
          </Grid>
          <p className={styles.muted}>{otherActivities}</p>
        </Stack>
      </Container>
    </Section>
  );
}
