import { Button, Container, FeatureCard, Section, SectionIndex } from '../../../design-system/index.js';
import { services } from '../../../content/serviceCatalog.js';
import { pagePaths } from '../../../content/siteNavigation.js';
import { useActiveSection } from '../../../hooks/useActiveSection.js';
import styles from './ServiceListSection.module.css';

const SERVICE_IDS = services.map((service) => service.id);
const SERVICE_INDEX_ITEMS = services.map((service) => ({ id: service.id, label: service.title }));

/*
 * Enam layanan dengan deskripsi lengkap. Di layar lebar, daftar isi menempel di kiri dan menandai
 * layanan yang sedang dibaca. id kartu menjadi anchor dari beranda dan footer (/layanan#solusi-iot).
 */
export function ServiceListSection() {
  const activeServiceId = useActiveSection(SERVICE_IDS);

  return (
    <Section tone="paper" labelledBy="judul-daftar-layanan">
      <Container className={styles.layout}>
        <h2 id="judul-daftar-layanan" className="visually-hidden">
          Daftar layanan
        </h2>
        <SectionIndex
          className={styles.index}
          label="Daftar isi layanan"
          items={SERVICE_INDEX_ITEMS}
          activeId={activeServiceId}
        />
        <div className={styles.serviceList}>
          {services.map((service, index) => (
            <FeatureCard
              key={service.id}
              id={service.id}
              layout="horizontal"
              image={service.image}
              eyebrow={String(index + 1).padStart(2, '0')}
              title={service.title}
              description={service.description}
              action={
                <Button
                  variant="secondary"
                  to={pagePaths.inquiry}
                  state={{ inquiryCategory: service.inquiryCategory }}
                  >
                  Diskusikan kebutuhan<span className="visually-hidden"> {service.title}</span>
                </Button>
              }
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}
