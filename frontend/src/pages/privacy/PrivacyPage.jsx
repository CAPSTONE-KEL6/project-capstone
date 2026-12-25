import { Container, Section, SectionHeading, Stack, TextLink } from '../../design-system/index.js';
import { company } from '../../content/companyProfile.js';
import { privacyPolicy } from '../../content/privacyPolicy.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import styles from './PrivacyPage.module.css';

export function PrivacyPage() {
  useDocumentTitle(`${privacyPolicy.title} | ${company.name}`);

  return (
    <PublicLayout hasClosingCallToAction={false}>
      <Section labelledBy="judul-kebijakan-privasi">
        <Container>
          <Stack gap="heading">
            <SectionHeading
              id="judul-kebijakan-privasi"
              headingLevel="h1"
              title={privacyPolicy.title}
              lead={privacyPolicy.lead}
            />
            {privacyPolicy.sections.map((section) => (
              <section key={section.id} aria-labelledby={section.id} className={styles.section}>
                <h2 id={section.id} className={styles.title}>
                  {section.title}
                </h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.items && (
                  <ul className={styles.list}>
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                {section.contactEmail && (
                  <p>
                    <TextLink href={`mailto:${section.contactEmail}`}>{section.contactEmail}</TextLink>
                  </p>
                )}
              </section>
            ))}
          </Stack>
        </Container>
      </Section>
    </PublicLayout>
  );
}
