import { joinClassNames } from '../../joinClassNames.js';
import { ScrollReveal } from '../ScrollReveal/ScrollReveal.jsx';
import { Tag } from '../Tag/Tag.jsx';
import styles from './FeatureCard.module.css';

const LAYOUT_CLASS_NAMES = {
  horizontal: styles.layoutHorizontal,
  stacked: styles.layoutStacked,
};

/**
 * Kartu foto + teks, bahasa visual utama situs (berawal dari kartu produk yang disukai pemilik).
 * `horizontal`: foto dan teks berdampingan di layar lebar; `isReversed` menukar sisinya.
 * `id` juga menjadi anchor kartu (mis. /layanan#iot). `action`: satu tombol opsional di bawah teks.
 */
export function FeatureCard({
  id,
  image,
  eyebrow,
  title,
  description,
  tags = [],
  layout = 'stacked',
  isReversed = false,
  revealDelay = 0,
  headingLevel = 'h3',
  action,
}) {
  const HeadingTag = headingLevel;
  const headingId = `kartu-${id}`;

  return (
    <ScrollReveal
      as="article"
      id={id}
      delay={revealDelay}
      aria-labelledby={headingId}
      className={joinClassNames(
        styles.featureCard,
        LAYOUT_CLASS_NAMES[layout],
        isReversed && styles.reversed,
      )}
    >
      <div className={styles.media}>
        <img
          className={styles.image}
          src={image.src}
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className={styles.body}>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <HeadingTag id={headingId} className={styles.title}>
          {title}
        </HeadingTag>
        {description && <p className={styles.description}>{description}</p>}
        {tags.length > 0 && (
          <ul role="list" className={styles.tagList} aria-label={`Cakupan ${title}`}>
            {tags.map((tag) => (
              <li key={tag}>
                <Tag>{tag}</Tag>
              </li>
            ))}
          </ul>
        )}
        {action && <div className={styles.action}>{action}</div>}
      </div>
    </ScrollReveal>
  );
}
