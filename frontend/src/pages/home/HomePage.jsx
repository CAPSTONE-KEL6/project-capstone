import { company } from '../../content/companyProfile.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import { HeroSection } from './sections/HeroSection.jsx';
import { InquiryProcessSection } from './sections/InquiryProcessSection.jsx';
import { InquirySection } from './sections/InquirySection.jsx';
import { PartnersSection } from './sections/PartnersSection.jsx';
import { ProductsSummarySection } from './sections/ProductsSummarySection.jsx';
import { ProfileSummarySection } from './sections/ProfileSummarySection.jsx';
import { ServicesSummarySection } from './sections/ServicesSummarySection.jsx';

/*
 * Beranda versi sekilas: setiap bagian menautkan ke halaman detailnya, ditutup alur penanganan
 * kebutuhan dan formulirnya.
 * Pita ajakan penutup dimatikan karena formulir sudah menjadi ajakan terakhir sebelum footer.
 */
export function HomePage() {
  useDocumentTitle(`${company.name} | Solusi Teknologi Informasi`);

  return (
    <PublicLayout hasHeroUnderHeader hasClosingCallToAction={false}>
      <HeroSection />
      <ServicesSummarySection />
      <ProductsSummarySection />
      <ProfileSummarySection />
      <PartnersSection />
      <InquiryProcessSection />
      <InquirySection />
    </PublicLayout>
  );
}
