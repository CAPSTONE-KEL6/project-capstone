import { Container, PartnerLogoMarquee, Section, SectionHeading, Stack } from '../../../design-system/index.js';
import { partners } from '../../../content/companyProfile.js';

/* Logo mitra nyata yang bergulir pelan; grid statisnya ada di /tentang-kami#mitra. */
export function PartnersSection() {
  return (
    <Section tone="white" spacing="compact" labelledBy="judul-mitra" hasDivider>
      <Container>
        <Stack gap="heading">
          <SectionHeading id="judul-mitra" title="Dipercaya Oleh" align="center" />
          <PartnerLogoMarquee partners={partners} />
        </Stack>
      </Container>
    </Section>
  );
}
