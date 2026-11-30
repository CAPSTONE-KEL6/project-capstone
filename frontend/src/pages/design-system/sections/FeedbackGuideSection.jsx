import { useState } from 'react';
import { EnvelopeSimple } from '@phosphor-icons/react';
import {
  Alert,
  Button,
  Card,
  ContactItem,
  Dialog,
  Grid,
  SectionHeading,
  Spinner,
  Stack,
  StageProgress,
} from '../../../design-system/index.js';
import { contact } from '../../../content/companyProfile.js';
import { TICKET_STAGES } from '../../../features/ticket-status/ticketStages.js';
import styles from '../DesignSystemPage.module.css';

/* Kartu dasar, pesan status, progres tiket, dan dialog. */
export function FeedbackGuideSection() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <section id="umpan-balik" className={styles.topic} aria-labelledby="judul-umpan-balik">
      <Stack gap="heading">
        <SectionHeading
          id="judul-umpan-balik"
          title="Kartu, pesan, dialog"
          lead="Warna status selalu disertai ikon dan teks. Pesan error menampilkan pesan dari API apa adanya. Dialog tertutup dengan Escape, tombol tutup, atau klik di luar panel."
        />
        <Grid layout="cards-2">
          <Card>
            <Stack gap="tight">
              <p className={styles.tokenName}>Card tone="white"</p>
              <p className={styles.muted}>Permukaan dasar: garis tipis, radius kartu, tanpa bayangan.</p>
            </Stack>
          </Card>
          <Card tone="navy">
            <Stack gap="tight">
              <p className={styles.tokenName}>Card tone="navy"</p>
              <ContactItem icon={EnvelopeSimple} label="Email">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </ContactItem>
            </Stack>
          </Card>
        </Grid>
        <Stack gap="default">
          <Alert tone="info">Nomor tiket dan kode akses juga kami kirim ke email Anda.</Alert>
          <Alert tone="success">Terima kasih. Permintaan Anda telah kami terima.</Alert>
          <Alert tone="danger">Nomor tiket atau kode akses tidak cocok.</Alert>
        </Stack>
        <StageProgress stages={TICKET_STAGES} currentIndex={2} label="Contoh progres tahapan tiket" />
        <div className={styles.row}>
          <Spinner />
          <span className={styles.muted}>Spinner, dipakai di dalam tombol saat memuat</span>
          <Button variant="secondary" onClick={() => setIsDialogOpen(true)}>
            Buka dialog contoh
          </Button>
        </div>
        <Dialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          title="Cek Status Tiket"
          description="Contoh dialog. Escape, tombol tutup, atau klik di luar panel menutupnya."
        >
          <Button onClick={() => setIsDialogOpen(false)}>Tutup</Button>
        </Dialog>
      </Stack>
    </section>
  );
}
