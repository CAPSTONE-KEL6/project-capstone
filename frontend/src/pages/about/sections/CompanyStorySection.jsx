import {
  Container,
  FactList,
  MediaSplit,
  ScrollReveal,
  Section,
  SectionHeading,
  Stack,
} from '../../../design-system/index.js';
import { about, company } from '../../../content/companyProfile.js';
import { companyFacts } from '../../../content/companyFacts.js';
import styles from './CompanyStorySection.module.css';

/* Profil lengkap dari situs lama, foto kota, dan fakta yang menghitung naik. */
export function CompanyStorySection() {
  return (
    <Section tone="white" labelledBy="judul-profil">
      <Container>
        <Stack gap="heading">
          <MediaSplit image={about.image} mediaPosition="end">
            <SectionHeading id="judul-profil" title={company.name} />
            <ScrollReveal className={styles.text}>
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </ScrollReveal>
          </MediaSplit>
          <FactList facts={companyFacts} />
        </Stack>
      </Container>
    </Section>
  );
}
