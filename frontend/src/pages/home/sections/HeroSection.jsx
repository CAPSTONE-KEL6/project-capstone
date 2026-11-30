import { Button, FloatingCardStack, HomeHero } from '../../../design-system/index.js';
import { heroContent } from '../../../content/companyProfile.js';
import { products } from '../../../content/productCatalog.js';
import { inquiryCallToAction, pagePaths } from '../../../content/siteNavigation.js';

const [tapCash, mandiriEmoney] = products;

export function HeroSection() {
  return (
    <HomeHero
      id="judul-hero"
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
  );
}
