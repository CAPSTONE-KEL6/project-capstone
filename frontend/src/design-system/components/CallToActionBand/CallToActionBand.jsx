import { Button } from '../Button/Button.jsx';
import { Container } from '../Container/Container.jsx';
import { ScrollReveal } from '../ScrollReveal/ScrollReveal.jsx';
import styles from './CallToActionBand.module.css';

/**
 * Pita ajakan di atas footer: satu kalimat ajakan dan satu tombol menuju formulir kebutuhan.
 * Latar abu lembut dengan garis tipis di atas; Mantis hanya di tombolnya, sesuai aturan warna hemat.
 * `action`: { label, to }.
 */
export function CallToActionBand({ id, title, lead, action }) {
  return (
    <section className={styles.callToActionBand} aria-labelledby={id}>
      <Container>
        <ScrollReveal className={styles.layout}>
          <div className={styles.message}>
            <h2 id={id} className={styles.title}>
              {title}
            </h2>
            {lead && <p className={styles.lead}>{lead}</p>}
          </div>
          <Button size="lg" to={action.to}>
            {action.label}
          </Button>
        </ScrollReveal>
      </Container>
    </section>
  );
}
