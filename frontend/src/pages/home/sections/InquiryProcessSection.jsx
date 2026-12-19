import { MagnifyingGlass } from '@phosphor-icons/react';
import { Button, Container, ProcessSteps, Section, SectionHeading } from '../../../design-system/index.js';
import { inquiryProcess } from '../../../content/inquiryProcess.js';
import { useTicketStatusDialog } from '../../../features/ticket-status/useTicketStatusDialog.js';
import styles from './InquiryProcessSection.module.css';

/* Menjelaskan apa yang terjadi setelah formulir dikirim, tepat sebelum formulir itu sendiri. */
export function InquiryProcessSection() {
  const { openTicketStatus } = useTicketStatusDialog();

  return (
    <Section id="alur-kebutuhan" tone="white" labelledBy="judul-alur-kebutuhan" hasDivider>
      <Container className={styles.layout}>
        <SectionHeading id="judul-alur-kebutuhan" title={inquiryProcess.title} lead={inquiryProcess.lead} />
        <ProcessSteps steps={inquiryProcess.steps} label="Langkah penanganan kebutuhan" />
        <div className={styles.actions}>
          <Button variant="secondary" leadingIcon={<MagnifyingGlass />} onClick={() => openTicketStatus()}>
            Sudah punya tiket? Cek status
          </Button>
        </div>
      </Container>
    </Section>
  );
}
