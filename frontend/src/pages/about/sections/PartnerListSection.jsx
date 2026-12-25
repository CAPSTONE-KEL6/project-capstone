import { Container, Section, SectionHeading, Stack } from '../../../design-system/index.js';
import { PARTNERS_SECTION_ID } from '../../../content/siteNavigation.js';
import { PartnerList } from '../../../features/partners/PartnerList.jsx';

export function PartnerListSection() {
  return (
    <Section id={PARTNERS_SECTION_ID} labelledBy="judul-daftar-mitra">
      <Container>
        <Stack gap="heading">
          <SectionHeading id="judul-daftar-mitra" title="Dipercaya oleh" />
          <PartnerList />
        </Stack>
      </Container>
    </Section>
  );
}
