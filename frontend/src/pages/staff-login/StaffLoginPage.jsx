import { ArrowLeft, Wrench } from '@phosphor-icons/react';
import { Button, Container, ScrollReveal, Section } from '../../design-system/index.js';
import { contact } from '../../content/companyProfile.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import styles from './StaffLoginPage.module.css';

// TODO: ganti halaman ini dengan form login yang memanggil POST /api/login (docs/API.md)
// setelah dashboard CRM selesai dibangun.
export function StaffLoginPage() {
  useDocumentTitle('Login Staf | PT Indo Buana Berkah');

  return (
    <PublicLayout>
      <Section tone="paper" labelledBy="judul-login-staf">
        <Container width="narrow">
          <ScrollReveal className={styles.panel}>
            <Wrench className={styles.icon} weight="duotone" aria-hidden="true" />
            <span className={styles.comingSoon}>Segera hadir</span>
            <h1 id="judul-login-staf" className={styles.title}>
              Dashboard CRM sedang dibangun
            </h1>
            <p className={styles.text}>
              Halaman ini untuk staf IBB mengelola inquiry dan prospek. Sementara itu, hubungi{' '}
              <a href={`mailto:${contact.email}`}>{contact.email}</a>.
            </p>
            <Button variant="secondary" to="/" leadingIcon={<ArrowLeft />}>
              Kembali ke Beranda
            </Button>
          </ScrollReveal>
        </Container>
      </Section>
    </PublicLayout>
  );
}
