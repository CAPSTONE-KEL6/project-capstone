import { Button, Container, HorizontalGallery, MediaTile, SectionHeading } from '../../../design-system/index.js';
import { services, servicesPageContent } from '../../../content/serviceCatalog.js';
import { pagePaths } from '../../../content/siteNavigation.js';

/* Enam layanan sebagai galeri foto yang bergeser saat di-scroll; detail tetap di /layanan. */
export function ServicesGallerySection() {
  return (
    <section id="layanan" aria-labelledby="judul-layanan">
      <HorizontalGallery
        label="Layanan TI"
        heading={
          <Container>
            <SectionHeading
              id="judul-layanan"
              title={servicesPageContent.title}
              action={
                <Button variant="secondary" to={pagePaths.services}>
                  Semua layanan
                </Button>
              }
            />
          </Container>
        }
      >
        {services.map((service) => (
          <li key={service.id}>
            <MediaTile image={service.image} title={service.title} to={`${pagePaths.services}#${service.id}`} />
          </li>
        ))}
      </HorizontalGallery>
    </section>
  );
}
