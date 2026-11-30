import {
  Button,
  Container,
  FactList,
  MediaSplit,
  Section,
  SectionHeading,
  Stack,
} from '../../../design-system/index.js';
import { about } from '../../../content/companyProfile.js';
import { companyFacts } from '../../../content/companyFacts.js';
import { pagePaths } from '../../../content/siteNavigation.js';

const [introParagraph] = about.paragraphs;

/* Sekilas profil: foto kota, paragraf pembuka, dan fakta yang menghitung naik. Cerita lengkap di /tentang-kami. */
export function ProfileSummarySection() {
  return (
    <Section id="tentang" tone="white" labelledBy="judul-tentang">
      <Container>
        <Stack gap="heading">
          <MediaSplit image={about.image}>
            <SectionHeading id="judul-tentang" title={about.title} lead={introParagraph} />
            <Button variant="secondary" to={pagePaths.about} >
              Profil lengkap
            </Button>
          </MediaSplit>
          <FactList facts={companyFacts} />
        </Stack>
      </Container>
    </Section>
  );
}
