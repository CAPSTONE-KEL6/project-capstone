import { products } from './productCatalog.js';
import { services } from './serviceCatalog.js';

/* Peta halaman publik. Satu sumber untuk route, navbar, footer, dan tautan antarhalaman. */

export const INQUIRY_SECTION_ID = 'ajukan-kebutuhan';
export const PARTNERS_SECTION_ID = 'mitra';
export const OFFICE_SECTION_ID = 'kantor';

export const pagePaths = {
  home: '/',
  about: '/tentang-kami',
  products: '/produk',
  services: '/layanan',
  staffLogin: '/login',
  designSystem: '/design-system',
  inquiry: `/#${INQUIRY_SECTION_ID}`,
};

export const navigationItems = [
  { label: 'Beranda', to: pagePaths.home, end: true },
  { label: 'Tentang Kami', to: pagePaths.about },
  { label: 'Produk', to: pagePaths.products },
  { label: 'Layanan', to: pagePaths.services },
];

export const inquiryCallToAction = { label: 'Ajukan Kebutuhan', to: pagePaths.inquiry };

/* Kolom tautan footer; setiap tautan menuju halaman atau anchor yang benar-benar ada. */
export const footerLinkGroups = [
  {
    id: 'perusahaan',
    title: 'Perusahaan',
    links: [
      { label: 'Beranda', to: pagePaths.home },
      { label: 'Tentang Kami', to: pagePaths.about },
      { label: 'Mitra', to: `${pagePaths.about}#${PARTNERS_SECTION_ID}` },
      { label: 'Kantor', to: `${pagePaths.about}#${OFFICE_SECTION_ID}` },
      { label: inquiryCallToAction.label, to: pagePaths.inquiry },
    ],
  },
  {
    id: 'produk',
    title: 'Produk',
    links: products.map((product) => ({ label: product.name, to: `${pagePaths.products}#${product.id}` })),
  },
  {
    id: 'layanan',
    title: 'Layanan',
    links: services.map((service) => ({ label: service.title, to: `${pagePaths.services}#${service.id}` })),
  },
];
