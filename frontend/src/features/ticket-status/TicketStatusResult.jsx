import { joinClassNames, StageProgress } from '../../design-system/index.js';
import { TICKET_STAGES } from './ticketStages.js';
import styles from './TicketStatusResult.module.css';

const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' });
const messageTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function TicketStatusResult({ ticket }) {
  const lampiran = Array.isArray(ticket.lampiran) ? ticket.lampiran : [];
  const pesan = Array.isArray(ticket.pesan) ? ticket.pesan : [];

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
        <div>
          <dt>Lampiran</dt>
          <dd>
            {lampiran.length === 0 ? (
              'Tidak ada lampiran'
            ) : (
              <ul className={styles.list}>
                {lampiran.map((file) => (
                  <li key={file.nama}>
                    {file.nama} ({file.ukuran_kb} KB)
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </div>
      </dl>
      <div className={styles.messages}>
        <h4>Pesan dari tim</h4>
        {pesan.length === 0 ? (
          <p className={styles.empty}>Belum ada pesan dari tim kami.</p>
        ) : (
          <ul className={styles.messageList}>
            {pesan.map((item) => (
              <li key={`${item.waktu}-${item.isi}`} className={styles.message}>
                <p className={styles.messageMeta}>
                  <strong>{item.pengirim}</strong>
                  {item.waktu && (
                    <time dateTime={new Date(Number(item.waktu)).toISOString()}>
                      {messageTimeFormatter.format(new Date(Number(item.waktu)))}
                    </time>
                  )}
                </p>
                <p className={styles.messageBody}>{item.isi}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
