import {
  Button,
  Container,
  FeatureCard,
  Grid,
  Section,
  SectionHeading,
  Stack,
} from '../../../design-system/index.js';
import { STAGGER_SECONDS } from '../../../design-system/tokens/motion.js';
import { products, productsPageContent } from '../../../content/productCatalog.js';
import { pagePaths } from '../../../content/siteNavigation.js';

const PRODUCTS_SUMMARY_LEAD =
  'Pilihan produk uang elektronik dan komponen pendukung untuk kebutuhan distribusi, operasional, serta pengadaan organisasi.';

function productNumber(index) {
  return String(index + 1).padStart(2, '0');
}

/* Sekilas produk: TapCash paling besar (produk utama pengadaan), dua produk lain di bawahnya. */
export function ProductsSummarySection() {
  const [featuredProduct, ...otherProducts] = products;

  return (
    <Section id="produk" tone="paper" labelledBy="judul-produk">
      <Container>
        <Stack gap="heading">
          <SectionHeading
            id="judul-produk"
            title={productsPageContent.title}
            lead={PRODUCTS_SUMMARY_LEAD}
            action={
              <Button variant="secondary" to={pagePaths.products} >
                Semua produk
              </Button>
            }
          />
          <Stack gap="loose">
            <FeatureCard
              id={`ringkas-${featuredProduct.id}`}
              layout="horizontal"
              image={featuredProduct.image}
              eyebrow={`${productNumber(0)} · ${featuredProduct.category}`}
              title={featuredProduct.name}
              description={featuredProduct.summary}
            />
            <Grid layout="cards-2">
              {otherProducts.map((product, index) => (
                <FeatureCard
                  key={product.id}
                  id={`ringkas-${product.id}`}
                  revealDelay={(index + 1) * STAGGER_SECONDS}
                  image={product.image}
                  eyebrow={`${productNumber(index + 1)} · ${product.category}`}
                  title={product.name}
                  description={product.summary}
                />
              ))}
            </Grid>
          </Stack>
        </Stack>
      </Container>
    </Section>
  );
}
