import { Button, Container, ScrollScaleImage, Section, SectionHeading, Stack } from '../../../design-system/index.js';
import { about } from '../../../content/companyProfile.js';
import { pagePaths } from '../../../content/siteNavigation.js';

/* Judul profil asli dan satu foto kota lebar yang membesar saat di-scroll; cerita lengkap di /tentang-kami. */
export function ProfileSummarySection() {
  return (
    <Section id="tentang" hasDivider labelledBy="judul-tentang">
      <Container>
        <Stack gap="heading">
          <SectionHeading
            id="judul-tentang"
            title={about.title}
            action={
              <Button variant="secondary" to={pagePaths.about}>
                Profil lengkap
              </Button>
            }
          />
          <ScrollScaleImage image={about.image} />
        </Stack>
      </Container>
    </Section>
  );
}
