import { Button, Container, FeatureCard, Section } from '../../../design-system/index.js';
import { products } from '../../../content/productCatalog.js';
import { pagePaths } from '../../../content/siteNavigation.js';
import styles from './ProductListSection.module.css';

/* Setiap produk satu kartu foto lebar, berselang-seling; tombolnya membuka formulir dengan kategori terisi. */
export function ProductListSection() {
  return (
    <Section tone="paper" labelledBy="judul-daftar-produk">
      <Container className={styles.layout}>
        <h2 id="judul-daftar-produk" className="visually-hidden">
          Daftar produk
        </h2>
        {products.map((product, index) => (
          <FeatureCard
            key={product.id}
            id={product.id}
            layout="horizontal"
            isReversed={index % 2 === 1}
            image={product.image}
            eyebrow={`${String(index + 1).padStart(2, '0')} · ${product.category}`}
            title={product.name}
            description={product.description}
            tags={product.uses}
            action={
              <Button
                to={pagePaths.inquiry}
                state={{ inquiryCategory: product.inquiryCategory }}
              >
                Diskusikan kebutuhan<span className="visually-hidden"> {product.name}</span>
              </Button>
            }
          />
        ))}
      </Container>
    </Section>
  );
}
