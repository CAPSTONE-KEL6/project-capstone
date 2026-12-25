import {
  Button,
  CallToActionBand,
  HomeHero,
  PageHero,
  SectionHeading,
  Stack,
} from '../../../design-system/index.js';
import { closingCallToAction, heroContent } from '../../../content/companyProfile.js';
import { servicesPageContent } from '../../../content/serviceCatalog.js';
import { inquiryCallToAction, pagePaths } from '../../../content/siteNavigation.js';
import { GuideExampleLabel } from '../GuideExampleLabel.jsx';
import styles from '../DesignSystemPage.module.css';

/* Pola pembuka dan penutup halaman. Di sini judulnya h3 agar halaman katalog tetap punya satu h1. */
export function HeroPatternGuideSection() {
  return (
    <section id="pola-pembuka" className={styles.topic} aria-labelledby="judul-pola-pembuka">
      <Stack gap="heading">
        <SectionHeading
          id="judul-pola-pembuka"
          title="Pola pembuka dan penutup"
          lead="Setiap halaman dibuka satu hero dan ditutup panel CTA lalu footer. HomeHero hanya di beranda; halaman lain memakai PageHero yang lebih pendek."
        />
        <GuideExampleLabel
          name="HomeHero"
          rule="Panel gradasi gelap dengan tepi bawah melengkung dan kisi interaktif: judul dengan satu frasa lime, satu kalimat, satu tombol utama + satu sekunder. Teks di kiri, isi `visual` di kanan (di beranda: empat foto bidang kerja)."
        />
        <div className={styles.previewFrame}>
          <HomeHero
            id="contoh-home-hero"
            headingLevel="h3"
            title={heroContent.title}
            highlight={heroContent.highlight}
            lead={heroContent.tagline}
            actions={
              <>
                <Button variant="accent" size="lg" hasArrow to={inquiryCallToAction.to}>
                  {inquiryCallToAction.label}
                </Button>
                <Button variant="secondary-inverse" size="lg" to={pagePaths.services}>
                  Lihat Layanan
                </Button>
              </>
            }
          />
        </div>
        <GuideExampleLabel name="PageHero" rule="Breadcrumb, judul, dan satu kalimat pengantar di kiri, satu atau dua foto di kanan, di atas gradasi melengkung." />
        <div className={styles.previewFrame}>
          <PageHero
            id="contoh-page-hero"
            headingLevel="h3"
            title={servicesPageContent.title}
            lead={servicesPageContent.lead}
            images={servicesPageContent.images}
            breadcrumbs={[
              { label: 'Beranda', to: pagePaths.home },
              { label: servicesPageContent.label, to: pagePaths.services },
            ]}
          />
        </div>
        <GuideExampleLabel
          name="CallToActionBand dan SiteFooter"
          rule="Panel navy dengan cahaya lime dan satu tombol utama, tepat di atas footer terang. Footer korporat lengkap tampil di bawah halaman ini."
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
