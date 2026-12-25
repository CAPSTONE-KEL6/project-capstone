import {
  Button,
  Container,
  joinClassNames,
  ScrollReveal,
  Section,
  SectionHeading,
  Stack,
  Tray,
} from '../../../design-system/index.js';
import { heroContent } from '../../../content/companyProfile.js';
import { offerings, offeringsHeading } from '../../../content/homePage.js';
import { products, softwareCatalog } from '../../../content/productCatalog.js';
import { services, staffingDetail } from '../../../content/serviceCatalog.js';
import { pagePaths } from '../../../content/siteNavigation.js';
import styles from './OfferingsSection.module.css';

const [tapCash, mandiriEmoney, chipCard] = products;
/* TapCash memakai foto tanpa latar agar kartunya sebesar Mandiri e-Money. */
const cardPhotos = [
  { id: tapCash.id, name: tapCash.name, image: heroContent.showcase.primary },
  { id: mandiriEmoney.id, name: mandiriEmoney.name, image: mandiriEmoney.image },
];
const staffingService = services.find((service) => service.id === 'it-professional-staffing');

/* Empat hal yang disediakan IBB, masing-masing menuju halaman rinciannya. Chip dan outsourcing dibuka foto besar. */
export function OfferingsSection() {
  return (
    <Section id="produk" labelledBy="judul-produk">
      <Container>
        <Stack gap="heading">
          <SectionHeading
            id="judul-produk"
            title={offeringsHeading.title}
            lead={offeringsHeading.lead}
          />
          <div className={styles.bento}>
            <OfferingCard
              className={styles.wide}
              title={softwareCatalog.title}
              description={softwareCatalog.lead}
              linkLabel="Lihat software"
              to={offeringsHeading.softwareTo}
            >
              <ul role="list" className={styles.softwareList}>
                {softwareCatalog.items.map((item) => (
                  <li key={item.id}>
                    <b>{item.name}</b>
                    <span>{item.description}</span>
                  </li>
                ))}
              </ul>
            </OfferingCard>

            <OfferingCard
              className={styles.narrow}
              {...offerings.staffing}
              photo={staffingService.image}
              to={`${pagePaths.services}#${staffingService.id}`}
            >
              <dl className={styles.staffing}>
                {staffingDetail.groups.slice(0, 2).map((group) => (
                  <div key={group.id}>
                    <dt>{group.title}</dt>
                    <dd>{group.items.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </OfferingCard>

            <OfferingCard
              className={styles.wide}
              tone="dark"
              {...offerings.cards}
              to={`${pagePaths.products}#${tapCash.id}`}
            >
              <div className={styles.cardImages}>
                {cardPhotos.map((product) => (
                  <figure key={product.id}>
                    <img
                      src={product.image.src}
                      width={product.image.width}
                      height={product.image.height}
                      alt={product.image.alt}
                      loading="lazy"
                    />
                    <figcaption>{product.name}</figcaption>
                  </figure>
                ))}
              </div>
            </OfferingCard>

            <OfferingCard
              className={styles.narrow}
              {...offerings.chip}
              photo={chipCard.image}
              to={`${pagePaths.products}#${chipCard.id}`}
            />
          </div>
        </Stack>
      </Container>
    </Section>
  );
}

function OfferingCard({ className, tone = 'tint', title, description, linkLabel, photo, to, children }) {
  return (
    <ScrollReveal className={joinClassNames(styles.cell, className)}>
      <Tray as="article" tone={tone} className={styles.tray} faceClassName={styles.face}>
        {photo && (
          <img
            className={styles.photo}
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            loading="lazy"
          />
        )}
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>
        {children && <div className={photo ? styles.details : styles.preview}>{children}</div>}
        <Button className={styles.link} variant={tone === 'dark' ? 'secondary-inverse' : 'secondary'} to={to}>
          {linkLabel}
        </Button>
      </Tray>
    </ScrollReveal>
  );
}
