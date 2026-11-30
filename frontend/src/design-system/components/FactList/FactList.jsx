import { joinClassNames } from '../../joinClassNames.js';
import { CountUp } from '../CountUp/CountUp.jsx';
import { ScrollReveal } from '../ScrollReveal/ScrollReveal.jsx';
import styles from './FactList.module.css';

/**
 * Deretan fakta singkat (nilai besar + label). Nilai angka menghitung naik saat terlihat
 * (`countFrom` mengatur titik awalnya). Hanya untuk fakta yang bisa dibuktikan.
 * `facts`: { label, value, countFrom? }.
 */
export function FactList({ facts, className }) {
  return (
    <ScrollReveal as="dl" staggerChildren className={joinClassNames(styles.factList, className)}>
      {facts.map((fact) => (
        <div key={fact.label} className={styles.fact}>
          <dt className={styles.label}>{fact.label}</dt>
          <dd className={styles.value}>
            {typeof fact.value === 'number' ? <CountUp value={fact.value} from={fact.countFrom} /> : fact.value}
          </dd>
        </div>
      ))}
    </ScrollReveal>
  );
}
