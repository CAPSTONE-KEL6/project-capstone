import { PageHero } from '../../design-system/index.js';
import { about, company, heroContent } from '../../content/companyProfile.js';
import { pagePaths } from '../../content/siteNavigation.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import { CapabilitiesSection } from './sections/CapabilitiesSection.jsx';
import { CompanyStorySection } from './sections/CompanyStorySection.jsx';
import { OfficeSection } from './sections/OfficeSection.jsx';
import { PartnerListSection } from './sections/PartnerListSection.jsx';
import { PortfolioSection } from './sections/PortfolioSection.jsx';
import { VisionMissionSection } from './sections/VisionMissionSection.jsx';

export function AboutPage() {
  useDocumentTitle(`Tentang Kami | ${company.name}`);

  return (
    <PublicLayout hasHeroUnderHeader>
      <PageHero
        id="judul-tentang-kami"
        title={about.title}
        images={[heroContent.image]}
        breadcrumbs={[
          { label: 'Beranda', to: pagePaths.home },
          { label: 'Tentang Kami', to: pagePaths.about },
        ]}
      />
      <CompanyStorySection />
      <CapabilitiesSection />
      <PortfolioSection />
      <VisionMissionSection />
      <PartnerListSection />
      <OfficeSection />
    </PublicLayout>
  );
}
