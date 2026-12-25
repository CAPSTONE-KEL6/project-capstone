import { Button, Container, ScrollReveal, Section, SectionHeading } from '../../../design-system/index.js';
import { inquiryProcess } from '../../../content/inquiryProcess.js';
import { inquiryCallToAction } from '../../../content/siteNavigation.js';
import styles from './HowToOrderSection.module.css';

/* Cara memesan di latar lime: empat langkah, tiga kepastian, satu tombol ke formulir. */
export function HowToOrderSection() {
  return (
    <Section id="cara-memesan" tone="lime" labelledBy="judul-cara-memesan">
      <Container>
        <SectionHeading
          id="judul-cara-memesan"
          title={inquiryProcess.title}
          lead={inquiryProcess.lead}
          action={
            <Button className={styles.action} size="lg" to={inquiryCallToAction.to}>
              {inquiryCallToAction.label}
            </Button>
          }
        />
        <ScrollReveal as="ol" role="list" staggerChildren className={styles.steps}>
          {inquiryProcess.steps.map((step, index) => (
            <li key={step.id} className={styles.step}>
              <span className={styles.number} aria-hidden="true">
                {index + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ScrollReveal>
        <ul role="list" className={styles.assurances}>
          {inquiryProcess.assurances.map((assurance) => (
            <li key={assurance}>{assurance}</li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
