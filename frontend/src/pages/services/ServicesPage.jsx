import { PageHero } from '../../design-system/index.js';
import { company } from '../../content/companyProfile.js';
import { servicesPageContent } from '../../content/serviceCatalog.js';
import { pagePaths } from '../../content/siteNavigation.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import { ServiceListSection } from './sections/ServiceListSection.jsx';
import { StaffingDetailSection } from './sections/StaffingDetailSection.jsx';

export function ServicesPage() {
  useDocumentTitle(`${servicesPageContent.label} | ${company.name}`);

  return (
    <PublicLayout hasHeroUnderHeader>
      <PageHero
        id="judul-halaman-layanan"
        title={servicesPageContent.title}
        lead={servicesPageContent.lead}
        images={servicesPageContent.images}
        breadcrumbs={[
          { label: 'Beranda', to: pagePaths.home },
          { label: servicesPageContent.label, to: pagePaths.services },
        ]}
      />
      <ServiceListSection />
      <StaffingDetailSection />
    </PublicLayout>
  );
}
