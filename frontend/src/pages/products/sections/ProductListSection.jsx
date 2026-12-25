import { Container, FeatureCard, Section, SectionHeading } from '../../../design-system/index.js';
import { products } from '../../../content/productCatalog.js';
import styles from './ProductListSection.module.css';

/* TapCash satu kartu lebar, dua produk lain berdampingan. */
export function ProductListSection() {
  return (
    <Section tone="blue" labelledBy="judul-daftar-produk">
      <Container className={styles.layout}>
        <SectionHeading id="judul-daftar-produk" title="Kartu dan chip uang elektronik" />
        <div className={styles.products}>
          {products.map((product, index) => (
            <FeatureCard
              key={product.id}
              id={product.id}
              layout={index === 0 ? 'horizontal' : 'stacked'}
              image={product.image}
              title={product.name}
              description={product.description}
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}
