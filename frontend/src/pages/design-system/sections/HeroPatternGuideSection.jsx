import {
  Button,
  CallToActionBand,
  FloatingCardStack,
  HomeHero,
  PageHero,
  SectionHeading,
  Stack,
} from '../../../design-system/index.js';
import { closingCallToAction, heroContent } from '../../../content/companyProfile.js';
import { products } from '../../../content/productCatalog.js';
import { servicesPageContent } from '../../../content/serviceCatalog.js';
import { inquiryCallToAction, pagePaths } from '../../../content/siteNavigation.js';
import { GuideExampleLabel } from '../GuideExampleLabel.jsx';
import styles from '../DesignSystemPage.module.css';

const [tapCash, mandiriEmoney] = products;

/* Pola pembuka dan penutup halaman. Di sini judulnya h3 agar halaman katalog tetap punya satu h1. */
export function HeroPatternGuideSection() {
  return (
    <section id="pola-pembuka" className={styles.topic} aria-labelledby="judul-pola-pembuka">
      <Stack gap="heading">
        <SectionHeading
          id="judul-pola-pembuka"
          title="Pola pembuka dan penutup"
          lead="Setiap halaman dibuka satu hero dan ditutup pita CTA lalu footer. HomeHero hanya di beranda; halaman lain memakai PageHero yang lebih pendek."
        />
        <GuideExampleLabel
          name="HomeHero + FloatingCardStack"
          rule="Foto penuh, judul per kata, satu aksi utama + satu sekunder, visual produk di kanan, tagline di bawah."
        />
        <div className={styles.previewFrame}>
          <HomeHero
            id="contoh-home-hero"
            headingLevel="h3"
            title={heroContent.title}
            lead={heroContent.lead}
            image={heroContent.image}
            tagline={heroContent.tagline}
            focusAreas={heroContent.focusAreas}
            actions={
              <>
                <Button variant="accent" size="lg" to={inquiryCallToAction.to}>
                  {inquiryCallToAction.label}
                </Button>
                <Button variant="secondary-inverse" size="lg" to={pagePaths.services}>
                  Lihat Layanan
                </Button>
              </>
            }
            visual={<FloatingCardStack backImage={mandiriEmoney.image} frontImage={tapCash.image} />}
          />
        </div>
        <GuideExampleLabel name="PageHero" rule="Breadcrumb, judul, satu kalimat pengantar di atas foto parallax." />
        <div className={styles.previewFrame}>
          <PageHero
            id="contoh-page-hero"
            headingLevel="h3"
            title={servicesPageContent.title}
            lead={servicesPageContent.lead}
            image={servicesPageContent.image}
            breadcrumbs={[
              { label: 'Beranda', to: pagePaths.home },
              { label: servicesPageContent.label, to: pagePaths.services },
            ]}
          />
        </div>
        <GuideExampleLabel
          name="CallToActionBand dan SiteFooter"
          rule="Pita abu lembut dengan satu tombol utama, tepat di atas footer navy. Footer korporat lengkap tampil di bawah halaman ini."
        />
        <div className={styles.previewFrame}>
          <CallToActionBand
            id="contoh-pita-cta"
            title={closingCallToAction.title}
            lead={closingCallToAction.lead}
            action={inquiryCallToAction}
          />
        </div>
      </Stack>
    </section>
  );
}
