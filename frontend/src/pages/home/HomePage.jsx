import { company } from '../../content/companyProfile.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import { FaqSection } from './sections/FaqSection.jsx';
import { HeroSection } from './sections/HeroSection.jsx';
import { InquiryProcessSection } from './sections/InquiryProcessSection.jsx';
import { InquirySection } from './sections/InquirySection.jsx';
import { PartnersSection } from './sections/PartnersSection.jsx';
import { ProductsSummarySection } from './sections/ProductsSummarySection.jsx';
import { ProfileSummarySection } from './sections/ProfileSummarySection.jsx';
import { ServicesGallerySection } from './sections/ServicesGallerySection.jsx';

/*
 * Beranda dipimpin gambar dengan teks sesingkat mungkin (permintaan pemilik): hero produk, galeri
 * layanan ter-pin, ubin produk, mitra, foto profil, tanya-jawab, alur setelah mengirim, formulir.
 * Detail ada di /layanan, /produk, /tentang-kami. Testimoni sengaja tidak ada (antislop R-18).
 */
export function HomePage() {
  useDocumentTitle(`${company.name} | Solusi Teknologi Informasi`);

  return (
    <PublicLayout hasHeroUnderHeader isHeroDark={false} hasClosingCallToAction={false}>
      <HeroSection />
      <ServicesGallerySection />
      <ProductsSummarySection />
      <PartnersSection />
      <ProfileSummarySection />
      <FaqSection />
      <InquiryProcessSection />
      <InquirySection />
    </PublicLayout>
  );
}
