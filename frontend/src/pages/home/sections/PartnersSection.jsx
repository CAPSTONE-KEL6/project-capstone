import { Container } from '../../../design-system/index.js';
import { PartnerList } from '../../../features/partners/PartnerList.jsx';
import styles from './PartnersSection.module.css';

/* Baris bukti tepat di bawah hero: semua mitra sebagai logo atau nama, tanpa kotak dan keterangan. */
export function PartnersSection() {
  return (
    <section id="mitra" className={styles.partners} aria-labelledby="judul-mitra">
      <Container>
        <h2 id="judul-mitra" className={styles.title}>
          Dipercaya oleh
        </h2>
        <PartnerList />
      </Container>
    </section>
  );
}
