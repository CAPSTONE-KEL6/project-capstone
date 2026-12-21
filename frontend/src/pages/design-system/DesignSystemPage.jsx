import { Container, Grid, Section, SectionHeading, SectionIndex, Stack } from '../../design-system/index.js';
import { useActiveSection } from '../../hooks/useActiveSection.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import { ActionGuideSection } from './sections/ActionGuideSection.jsx';
import { ColorGuideSection } from './sections/ColorGuideSection.jsx';
import { ContentPatternGuideSection } from './sections/ContentPatternGuideSection.jsx';
import { FeedbackGuideSection } from './sections/FeedbackGuideSection.jsx';
import { FormGuideSection } from './sections/FormGuideSection.jsx';
import { HeroPatternGuideSection } from './sections/HeroPatternGuideSection.jsx';
import { LayoutGuideSection } from './sections/LayoutGuideSection.jsx';
import { MotionGuideSection } from './sections/MotionGuideSection.jsx';
import { NavigationGuideSection } from './sections/NavigationGuideSection.jsx';
import { ScaleGuideSection } from './sections/ScaleGuideSection.jsx';
import { TypographyGuideSection } from './sections/TypographyGuideSection.jsx';

const GUIDE_TOPICS = [
  { id: 'warna', label: 'Warna' },
  { id: 'tipografi', label: 'Tipografi' },
  { id: 'skala', label: 'Spasi dan elevasi' },
  { id: 'tata-letak', label: 'Tata letak' },
  { id: 'navigasi', label: 'Navigasi' },
  { id: 'tombol', label: 'Tombol dan tautan' },
  { id: 'form', label: 'Form' },
  { id: 'umpan-balik', label: 'Kartu dan pesan' },
  { id: 'pola-pembuka', label: 'Pola pembuka' },
  { id: 'pola-isi', label: 'Pola isi' },
  { id: 'gerak', label: 'Gerak' },
];

const GUIDE_TOPIC_IDS = GUIDE_TOPICS.map((topic) => topic.id);

/* Katalog internal untuk tim: token, tata letak, komponen, dan pola section. Perbarui setiap kali berubah. */
export function DesignSystemPage() {
  useDocumentTitle('Design System | PT Indo Buana Berkah');
  const activeTopicId = useActiveSection(GUIDE_TOPIC_IDS);

  return (
    <PublicLayout hasClosingCallToAction={false}>
      <Section tone="paper" spacing="compact" labelledBy="judul-design-system">
        <Container>
          <SectionHeading
            id="judul-design-system"
            headingLevel="h1"
            title="Design System IBB"
            lead="Panduan visual Swiss + rasa Apple: grid 12 kolom, skala jarak 8 px, Inter besar dan tenang, putih dan navy dengan Mantis untuk aksi utama. Halaman hanya merangkai komponen dari frontend/src/design-system."
          />
        </Container>
      </Section>
      <Section tone="white">
        <Container>
          <Grid layout="aside-3-9" align="start">
            <SectionIndex label="Daftar isi design system" items={GUIDE_TOPICS} activeId={activeTopicId} />
            <Stack gap="loose">
              <ColorGuideSection />
              <TypographyGuideSection />
              <ScaleGuideSection />
              <LayoutGuideSection />
              <NavigationGuideSection />
              <ActionGuideSection />
              <FormGuideSection />
              <FeedbackGuideSection />
              <HeroPatternGuideSection />
              <ContentPatternGuideSection />
              <MotionGuideSection />
            </Stack>
          </Grid>
        </Container>
      </Section>
    </PublicLayout>
  );
}
