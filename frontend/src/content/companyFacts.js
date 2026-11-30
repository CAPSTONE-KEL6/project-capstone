import { company, partners } from './companyProfile.js';
import { products } from './productCatalog.js';
import { services } from './serviceCatalog.js';

/* Tahun berdiri menghitung dari awal dekade agar geraknya singkat, bukan dari nol. */
const FOUNDED_YEAR_COUNT_FROM = 2000;

/*
 * Fakta yang dihitung langsung dari data situs ini; tidak ada angka perkiraan (antislop R-17).
 * Angka "20+ Proyek Selesai" dan "8+ Mitra & Klien" dari situs lama sengaja belum ditampilkan
 * sampai ada sumbernya.
 */
export const companyFacts = [
  { label: `Berdiri di ${company.city}`, value: company.foundedYear, countFrom: FOUNDED_YEAR_COUNT_FROM },
  { label: 'Layanan TI', value: services.length },
  { label: 'Produk uang elektronik dan komponen', value: products.length },
  { label: 'Mitra pengadaan', value: partners.length },
];
