import { Button, HomeHero } from '../../../design-system/index.js';
import { heroContent } from '../../../content/companyProfile.js';
import { heroFields } from '../../../content/homePage.js';
import { inquiryCallToAction, pagePaths } from '../../../content/siteNavigation.js';
import { HeroFields } from './HeroFields.jsx';

/* Judul asli di kiri, empat bidang kerja IBB di kanan: software, infrastruktur, IoT, kartu dan chip. */
export function HeroSection() {
  return (
    <HomeHero
      id="judul-hero"
      title={heroContent.title}
      highlight={heroContent.highlight}
      lead={heroContent.lead}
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
      visual={<HeroFields fields={heroFields} />}
    />
  );
}
