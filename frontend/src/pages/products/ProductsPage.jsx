import { PageHero } from '../../design-system/index.js';
import { company } from '../../content/companyProfile.js';
import { productsPageContent } from '../../content/productCatalog.js';
import { pagePaths } from '../../content/siteNavigation.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import { ProcurementFlowSection } from './sections/ProcurementFlowSection.jsx';
import { ProductListSection } from './sections/ProductListSection.jsx';

export function ProductsPage() {
  useDocumentTitle(`Produk | ${company.name}`);

  return (
    <PublicLayout hasHeroUnderHeader>
      <PageHero
        id="judul-halaman-produk"
        title={productsPageContent.title}
        lead={productsPageContent.lead}
        image={productsPageContent.image}
        breadcrumbs={[
          { label: 'Beranda', to: pagePaths.home },
          { label: productsPageContent.label, to: pagePaths.products },
        ]}
      />
      <ProductListSection />
      <ProcurementFlowSection />
    </PublicLayout>
  );
}
