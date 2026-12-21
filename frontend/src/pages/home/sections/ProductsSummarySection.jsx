import { Button, Container, Grid, MediaTile, Section, SectionHeading, Stack } from '../../../design-system/index.js';
import { products, productsPageContent } from '../../../content/productCatalog.js';
import { pagePaths } from '../../../content/siteNavigation.js';

/* Tiga produk sebagai ubin foto besar dengan nama dan kategori saja; detail di /produk. */
export function ProductsSummarySection() {
  return (
    <Section id="produk" hasDivider labelledBy="judul-produk">
      <Container>
        <Stack gap="heading">
          <SectionHeading
            id="judul-produk"
            title={productsPageContent.title}
            action={
              <Button variant="secondary" to={pagePaths.products}>
                Semua produk
              </Button>
            }
          />
          <Grid as="ul" role="list" layout="cards-3" aria-label="Produk">
            {products.map((product) => (
              <li key={product.id}>
                <MediaTile
                  image={product.image}
                  title={product.name}
                  meta={product.category}
                  to={`${pagePaths.products}#${product.id}`}
                />
              </li>
            ))}
          </Grid>
        </Stack>
      </Container>
    </Section>
  );
}
