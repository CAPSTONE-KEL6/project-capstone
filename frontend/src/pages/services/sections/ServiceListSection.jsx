import { Container, ScrollReveal, Section, SectionIndex, joinClassNames } from '../../../design-system/index.js';
import { services } from '../../../content/serviceCatalog.js';
import { SERVICE_TONE_CLASS_NAMES } from '../../../features/services/serviceTones.js';
import { useActiveSection } from '../../../hooks/useActiveSection.js';
import styles from './ServiceListSection.module.css';

const SERVICE_IDS = services.map((service) => service.id);
const SERVICE_INDEX_ITEMS = services.map((service) => ({ id: service.id, label: service.title }));

/*
 * Enam layanan: foto dan deskripsi menyatu dalam blok berwarna tetap per layanan, tanpa tombol; ajakan ke
 * formulir cukup satu di panel penutup. Di layar lebar, daftar isi menempel di kiri dan menandai layanan yang
 * sedang dibaca. id blok menjadi anchor dari beranda dan footer (/layanan#solusi-iot).
 */
export function ServiceListSection() {
  const activeServiceId = useActiveSection(SERVICE_IDS);

  return (
    <Section labelledBy="judul-daftar-layanan">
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
          {services.map((service) => (
            <ScrollReveal
              as="article"
              key={service.id}
              id={service.id}
              aria-labelledby={`layanan-${service.id}`}
              className={joinClassNames(styles.service, SERVICE_TONE_CLASS_NAMES[service.tone])}
            >
              <img
                className={styles.photo}
                src={service.image.src}
                width={service.image.width}
                height={service.image.height}
                alt={service.image.alt}
                loading="lazy"
              />
              <div className={styles.body}>
                <h3 id={`layanan-${service.id}`} className={styles.title}>
                  {service.title}
                </h3>
                <p>{service.description}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
