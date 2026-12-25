import { useState } from 'react';
import { Container, Section, SectionHeading, SegmentedControl } from '../../../design-system/index.js';
import { procurementFlows } from '../../../content/productCatalog.js';
import styles from './ProcurementFlowSection.module.css';

/* Pengunjung memilih Kartu atau Chip dan melihat tahap serta syaratnya. */
export function ProcurementFlowSection() {
  const [selectedId, setSelectedId] = useState(procurementFlows.options[0].id);
  const flow = procurementFlows.options.find((option) => option.id === selectedId);

  return (
    <Section tone="lime" className={styles.section} labelledBy="judul-alur-pengadaan">
      <Container>
        <SectionHeading id="judul-alur-pengadaan" title={procurementFlows.title} lead={procurementFlows.lead} />
        <div className={styles.control}>
          <SegmentedControl
            label="Jenis produk"
            options={procurementFlows.options}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </div>
        <div className={styles.panels} aria-live="polite">
          <div className={styles.summary}>
            <h3 className={styles.summaryTitle}>{flow.title}</h3>
            <p className={styles.summaryText}>{flow.summary}</p>
            <dl className={styles.facts}>
              {flow.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={styles.details}>
            <h3 className={styles.detailsTitle}>Tahap pengadaan</h3>
            <ol role="list" className={styles.steps}>
              {flow.steps.map((step, index) => (
                <li key={step.id}>
                  <span className={styles.number} aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <h4 className={styles.stepTitle}>{step.title}</h4>
                    <p className={styles.stepText}>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </Section>
  );
}
