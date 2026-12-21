import { Button, HomeHero, ProductShowcase } from '../../../design-system/index.js';
import { heroContent } from '../../../content/companyProfile.js';
import { inquiryCallToAction, pagePaths } from '../../../content/siteNavigation.js';

/* Judul asli + tagline asli sebagai satu kalimat pendek; visual produk nyata yang dominan. */
export function HeroSection() {
  return (
    <HomeHero
      id="judul-hero"
      title={heroContent.title}
      lead={heroContent.tagline}
      actions={
        <>
          <Button size="lg" to={inquiryCallToAction.to}>
            {inquiryCallToAction.label}
          </Button>
          <Button variant="secondary" size="lg" to={pagePaths.services}>
            Lihat Layanan
          </Button>
        </>
      }
      visual={<ProductShowcase {...heroContent.showcase} />}
    />
  );
}
