import { joinClassNames, StageProgress } from '../../design-system/index.js';
import { TICKET_STAGES } from './ticketStages.js';
import styles from './TicketStatusResult.module.css';

const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' });

export function TicketStatusResult({ ticket }) {
  return (
    <section className={styles.result} aria-labelledby="judul-hasil-tiket" aria-live="polite">
      <h3 id="judul-hasil-tiket" className={joinClassNames(styles.ticketNumber, 'tabular-numbers')}>
        {ticket.no}
      </h3>
      <StageProgress
        stages={TICKET_STAGES}
        currentIndex={ticket.stage}
        label={`Tahapan tiket, saat ini ${TICKET_STAGES[ticket.stage]}`}
      />
      <dl className={styles.details}>
        <div>
          <dt>Kategori</dt>
          <dd>{ticket.kat}</dd>
        </div>
        <div>
          <dt>Diajukan</dt>
          <dd>{dateFormatter.format(new Date(ticket.created))}</dd>
        </div>
        <div>
          <dt>Jadwal konsultasi</dt>
          <dd>{ticket.jadwal || 'Belum dijadwalkan'}</dd>
        </div>
      </dl>
    </section>
  );
}
