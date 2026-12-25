import { AppWindow, Code, CreditCard, Cpu, Desktop, HardDrives, ShieldCheck, UsersThree, Wallet } from '@phosphor-icons/react';
import { products, softwareCatalog } from './productCatalog.js';
import { services } from './serviceCatalog.js';

/* Peta halaman publik. Satu sumber untuk route, navbar, footer, dan tautan antarhalaman. */

export const INQUIRY_SECTION_ID = 'ajukan-kebutuhan';
export const PARTNERS_SECTION_ID = 'mitra';
export const OFFICE_SECTION_ID = 'kantor';
export const PORTFOLIO_SECTION_ID = 'portofolio';
export const SOFTWARE_SECTION_ID = 'katalog-software';

export const pagePaths = {
  home: '/',
  about: '/tentang-kami',
  products: '/produk',
  services: '/layanan',
  staffLogin: '/login',
  privacy: '/kebijakan-privasi',
  designSystem: '/design-system',
  inquiry: `/#${INQUIRY_SECTION_ID}`,
};

const [softwareService] = services;

/* Ikon garis tipis di mega menu: penanda jenis item agar daftar cepat dipindai, bukan hiasan. */
const PRODUCT_ICONS = { tapcash: CreditCard, 'mandiri-emoney': Wallet, 'chip-kartu-uang-elektronik': Cpu };
export const SERVICE_ICONS = {
  'pengembangan-perangkat-lunak': Code,
  'pengadaan-hardware-software': Desktop,
  'it-infrastructure': HardDrives,
  'solusi-iot': Cpu,
  'it-professional-staffing': UsersThree,
  'networking-security': ShieldCheck,
};

const softwareCatalogLink = {
  label: softwareCatalog.title,
  icon: AppWindow,
  to: `${pagePaths.products}#${SOFTWARE_SECTION_ID}`,
};

/*
 * Menu utama. Produk dan Layanan membuka mega menu: daftar item (judul + satu baris dari konten asli)
 * dan, khusus Layanan, satu kartu unggulan bergambar. `to` tetap ada sebagai tautan "lihat semua" dan penanda aktif.
 */
export const navigationItems = [
  { id: 'beranda', label: 'Beranda', to: pagePaths.home, end: true },
  { id: 'tentang-kami', label: 'Tentang Kami', to: pagePaths.about },
  {
    id: 'produk',
    label: 'Produk',
    to: pagePaths.products,
    megaMenu: {
      overviewLabel: 'Semua produk',
      items: [
        softwareCatalogLink,
        ...products.map((product) => ({
          label: product.name,
          icon: PRODUCT_ICONS[product.id],
          to: `${pagePaths.products}#${product.id}`,
        })),
      ],
    },
  },
  {
    id: 'layanan',
    label: 'Layanan',
    to: pagePaths.services,
    megaMenu: {
      overviewLabel: 'Semua layanan',
      items: services.map((service) => ({
        label: service.title,
        icon: SERVICE_ICONS[service.id],
        to: `${pagePaths.services}#${service.id}`,
      })),
      featured: {
        title: softwareService.title,
        image: softwareService.image,
        to: `${pagePaths.services}#${softwareService.id}`,
      },
    },
  },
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
      { label: 'Portofolio', to: `${pagePaths.about}#${PORTFOLIO_SECTION_ID}` },
      { label: 'Mitra', to: `${pagePaths.about}#${PARTNERS_SECTION_ID}` },
      { label: 'Kantor', to: `${pagePaths.about}#${OFFICE_SECTION_ID}` },
      { label: inquiryCallToAction.label, to: pagePaths.inquiry },
      { label: 'Kebijakan Privasi', to: pagePaths.privacy },
      { label: 'Login Staf', to: pagePaths.staffLogin },
    ],
  },
  {
    id: 'produk',
    title: 'Produk',
    links: [
      { label: softwareCatalogLink.label, to: softwareCatalogLink.to },
      ...products.map((product) => ({ label: product.name, to: `${pagePaths.products}#${product.id}` })),
    ],
  },
  {
    id: 'layanan',
    title: 'Layanan',
    links: services.map((service) => ({ label: service.title, to: `${pagePaths.services}#${service.id}` })),
  },
];
