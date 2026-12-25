import { ArrowRight } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { Button, Container, ScrollReveal, Section, SectionHeading, Stack, joinClassNames } from '../../../design-system/index.js';
import { needsAndSolutions } from '../../../content/homePage.js';
import { services } from '../../../content/serviceCatalog.js';
import { pagePaths } from '../../../content/siteNavigation.js';
import { SERVICE_TONE_CLASS_NAMES } from '../../../features/services/serviceTones.js';
import styles from './NeedsSection.module.css';

/* Enam layanan dibaca dari sisi klien: keadaan yang dialami dulu, baru layanan yang menjawabnya. */
export function NeedsSection() {
  return (
    <Section id="layanan" labelledBy="judul-layanan">
      <Container>
        <Stack gap="heading">
          <SectionHeading
            id="judul-layanan"
            title={needsAndSolutions.title}
            lead={needsAndSolutions.lead}
            action={
              <Button variant="secondary" to={pagePaths.services}>
                Semua layanan
              </Button>
            }
          />
          <ScrollReveal as="ul" role="list" staggerChildren className={styles.needs}>
            {services.map((service) => (
              <li key={service.id}>
                <Link
                  className={joinClassNames(styles.need, SERVICE_TONE_CLASS_NAMES[service.tone])}
                  to={`${pagePaths.services}#${service.id}`}
                >
                  <span className={styles.situation}>{service.need}</span>
                  <span className={styles.solution}>
                    {service.title}
                    <ArrowRight aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ScrollReveal>
        </Stack>
      </Container>
    </Section>
  );
}
