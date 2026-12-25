import { company } from '../../content/companyProfile.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import { FaqSection } from './sections/FaqSection.jsx';
import { HeroSection } from './sections/HeroSection.jsx';
import { HowToOrderSection } from './sections/HowToOrderSection.jsx';
import { InquirySection } from './sections/InquirySection.jsx';
import { NeedsSection } from './sections/NeedsSection.jsx';
import { OfferingsSection } from './sections/OfferingsSection.jsx';
import { PartnersSection } from './sections/PartnersSection.jsx';
import { PortfolioSummarySection } from './sections/PortfolioSummarySection.jsx';
import { ProfileSummarySection } from './sections/ProfileSummarySection.jsx';
import { TicketTrackingSection } from './sections/TicketTrackingSection.jsx';

/*
 * Beranda meyakinkan klien B2B dengan urutan: bidang kerja, mitra, kebutuhan dan layanannya, bukti
 * pekerjaan, yang disediakan, cara memesan, pantau tiket, profil, tanya-jawab, formulir.
 * Detail ada di /layanan, /produk, /tentang-kami. Testimoni sengaja tidak ada (antislop R-18).
 */
export function HomePage() {
  useDocumentTitle(`${company.name} | Solusi Teknologi Informasi`);

  return (
    <PublicLayout hasHeroUnderHeader hasClosingCallToAction={false}>
      <HeroSection />
      <PartnersSection />
      <NeedsSection />
      <PortfolioSummarySection />
      <OfferingsSection />
      <HowToOrderSection />
      <TicketTrackingSection />
      <ProfileSummarySection />
      <FaqSection />
      <InquirySection />
    </PublicLayout>
  );
}
