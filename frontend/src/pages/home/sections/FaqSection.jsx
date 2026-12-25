import { Accordion, Container, Section, SectionHeading } from '../../../design-system/index.js';
import { frequentQuestions } from '../../../content/frequentQuestions.js';
import styles from './FaqSection.module.css';

/* Judul di kiri, tanya-jawab di kanan. Jawabannya fakta sistem; satu jawaban terbuka pada satu waktu. */
export function FaqSection() {
  return (
    <Section id="tanya-jawab" tone="mint" labelledBy="judul-tanya-jawab">
      <Container className={styles.layout}>
        <SectionHeading id="judul-tanya-jawab" title="Pertanyaan umum" />
        <Accordion items={frequentQuestions} defaultOpenId={frequentQuestions[0].id} />
      </Container>
    </Section>
  );
}
