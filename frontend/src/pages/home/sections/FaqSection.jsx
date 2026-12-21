import { Accordion, Container, Grid, Section, SectionHeading } from '../../../design-system/index.js';
import { frequentQuestions } from '../../../content/frequentQuestions.js';

/* Tanya-jawab yang jawabannya fakta sistem; judul di kiri, daftar di kanan (grid 5/7). */
export function FaqSection() {
  return (
    <Section id="tanya-jawab" hasDivider labelledBy="judul-tanya-jawab">
      <Container>
        <Grid layout="split-5-7" align="start">
          <SectionHeading id="judul-tanya-jawab" title="Pertanyaan umum" />
          <Accordion items={frequentQuestions} />
        </Grid>
      </Container>
    </Section>
  );
}
