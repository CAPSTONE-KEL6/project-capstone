import { Container, NumberedList, Section, SectionHeading, Stack } from '../../../design-system/index.js';
import { inquiryProcess } from '../../../content/inquiryProcess.js';

/* Urutan nyata setelah formulir dikirim, tepat di atas formulir; nomor tiket tampil dalam huruf mono. */
export function InquiryProcessSection() {
  return (
    <Section id="alur-kebutuhan" hasDivider labelledBy="judul-alur-kebutuhan">
      <Container>
        <Stack gap="heading">
          <SectionHeading id="judul-alur-kebutuhan" title={inquiryProcess.title} />
          <NumberedList items={inquiryProcess.steps} label="Langkah setelah formulir dikirim" />
        </Stack>
      </Container>
    </Section>
  );
}
