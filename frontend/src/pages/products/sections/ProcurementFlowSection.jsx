import { Container, ProcessSteps, Section, SectionHeading } from '../../../design-system/index.js';
import { procurementSteps } from '../../../content/productCatalog.js';
import styles from './ProcurementFlowSection.module.css';

/* Alur kebutuhan produk dari situs lama; pita ajakan di bawahnya membawa ke formulir. */
export function ProcurementFlowSection() {
  return (
    <Section tone="white" labelledBy="judul-alur-pengadaan">
      <Container className={styles.layout}>
        <SectionHeading id="judul-alur-pengadaan" title="Mulai dari kebutuhan Anda" />
        <ProcessSteps steps={procurementSteps} label="Langkah pengadaan produk" />
      </Container>
    </Section>
  );
}
