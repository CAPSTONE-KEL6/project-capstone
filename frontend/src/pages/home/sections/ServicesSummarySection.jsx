import {
  Button,
  Container,
  Grid,
  Section,
  SectionHeading,
  ServiceCard,
  Stack,
} from '../../../design-system/index.js';
import { services, servicesPageContent } from '../../../content/serviceCatalog.js';
import { pagePaths } from '../../../content/siteNavigation.js';

/*
 * Sekilas enam layanan sebagai kartu bernomor. Kartu sengaja seragam: keenam layanan setara dan dibaca
 * sebagai satu daftar pilihan. Detail dan foto tiap layanan ada di /layanan.
 */
export function ServicesSummarySection() {
  return (
    <Section id="layanan" tone="white" labelledBy="judul-layanan">
      <Container>
        <Stack gap="heading">
          <SectionHeading
            id="judul-layanan"
            title={servicesPageContent.title}
            lead={servicesPageContent.lead}
            action={
              <Button variant="secondary" to={pagePaths.services}>
                Semua layanan
              </Button>
            }
          />
          <Grid as="ul" role="list" layout="cards-3" isStaggered>
            {services.map((service, index) => (
              <li key={service.id}>
                <ServiceCard
                  id={service.id}
                  number={String(index + 1).padStart(2, '0')}
                  title={service.title}
                  description={service.summary}
                  to={`${pagePaths.services}#${service.id}`}
                  linkLabel="Lihat detail layanan"
                />
              </li>
            ))}
          </Grid>
        </Stack>
      </Container>
    </Section>
  );
}
