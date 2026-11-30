import { Button, Container, Section, SectionHeading } from '../../design-system/index.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';

export function NotFoundPage() {
  useDocumentTitle('Halaman tidak ditemukan | PT Indo Buana Berkah');

  return (
    <PublicLayout>
      <Section tone="paper" labelledBy="judul-tidak-ditemukan">
        <Container width="narrow">
          <SectionHeading
            id="judul-tidak-ditemukan"
            headingLevel="h1"
            title="Halaman tidak ditemukan"
            lead="Alamat ini tidak ada. Kembali ke beranda untuk melihat produk dan layanan kami."
          />
          <p>
            <Button to="/">Kembali ke Beranda</Button>
          </p>
        </Container>
      </Section>
    </PublicLayout>
  );
}
