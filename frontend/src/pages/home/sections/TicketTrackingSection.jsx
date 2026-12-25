import { Button, Container, ScrollReveal, Section, StageProgress } from '../../../design-system/index.js';
import { ticketTracking } from '../../../content/homePage.js';
import { TICKET_STAGES } from '../../../features/ticket-status/ticketStages.js';
import { useTicketStatusDialog } from '../../../features/ticket-status/useTicketStatusDialog.js';
import styles from './TicketTrackingSection.module.css';

/* Cuplikan layar status tiket (data contoh) dan tombol yang membuka dialog cek status sungguhan. */
export function TicketTrackingSection() {
  const { openTicketStatus } = useTicketStatusDialog();

  return (
    <Section id="pantau-tiket" labelledBy="judul-pantau-tiket">
      <Container>
        <ScrollReveal className={styles.panel}>
          <div className={styles.text}>
            <h2 id="judul-pantau-tiket" className={styles.title}>
              {ticketTracking.title}
            </h2>
            <ul role="list" className={styles.benefits}>
              {ticketTracking.benefits.map((benefit) => (
                <li key={benefit.id}>
                  <h3 className={styles.benefitTitle}>{benefit.title}</h3>
                  <p className={styles.benefitText}>{benefit.description}</p>
                </li>
              ))}
            </ul>
            <Button onClick={() => openTicketStatus()}>Cek Status Tiket</Button>
          </div>

          <div className={styles.screenSide} aria-hidden="true">
            <div className={styles.window}>
              <div className={styles.windowBar}>
                <i />
                <i />
                <i />
              </div>
              <div className={styles.screen}>
                <p className={styles.screenHeader}>
                  <b>{ticketTracking.sampleTicketNumber}</b>
                  <span>Contoh</span>
                </p>
                <div className={styles.card}>
                  <StageProgress
                    stages={TICKET_STAGES}
                    currentIndex={ticketTracking.sampleStageIndex}
                    label="Contoh tahapan tiket"
                  />
                </div>
                <dl className={styles.card}>
                  <div>
                    <dt>Kategori</dt>
                    <dd>{ticketTracking.sampleCategory}</dd>
                  </div>
                  <div>
                    <dt>Jadwal konsultasi</dt>
                    <dd>Belum dijadwalkan</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </Container>
    </Section>
  );
}
