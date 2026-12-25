import { Button } from '../Button/Button.jsx';
import { Container } from '../Container/Container.jsx';
import { InteractiveGrid } from '../InteractiveGrid/InteractiveGrid.jsx';
import { ScrollReveal } from '../ScrollReveal/ScrollReveal.jsx';
import styles from './CallToActionBand.module.css';

/**
 * Ajakan penutup di atas footer: kartu navy dengan cahaya lime dan kisi interaktif. Ajakan di kiri,
 * satu tombol menuju formulir di kanan, lalu langkah singkat setelahnya.
 * `action`: { label, to }. `steps`: string[] opsional.
 */
export function CallToActionBand({ id, title, lead, action, steps = [] }) {
  return (
    <section className={styles.callToActionBand} aria-labelledby={id}>
      <Container>
        <ScrollReveal className={styles.panel}>
          <InteractiveGrid />
          <div className={styles.message}>
            <h2 id={id} className={styles.title}>
              {title}
            </h2>
            {lead && <p className={styles.lead}>{lead}</p>}
          </div>
          <Button className={styles.action} variant="accent" size="lg" hasArrow to={action.to}>
            {action.label}
          </Button>
          {steps.length > 0 && (
            <ol className={styles.steps}>
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          )}
        </ScrollReveal>
      </Container>
    </section>
  );
}
