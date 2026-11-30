import { useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Pause, Play } from '@phosphor-icons/react';
import { joinClassNames } from '../../joinClassNames.js';
import styles from './Marquee.module.css';

/**
 * Deretan item yang bergulir horizontal tanpa ujung. Isi digandakan sekali agar putarannya mulus;
 * salinan kedua disembunyikan dari pembaca layar. Gerak berhenti saat disorot kursor atau fokus,
 * bisa dijeda lewat tombol (gerak lebih dari 5 detik wajib bisa dihentikan), dan tampil statis
 * bila pengguna memilih reduced motion.
 */
export function Marquee({ items, getItemKey, renderItem, label, className }) {
  const prefersReducedMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);

  if (prefersReducedMotion) {
    return (
      <div className={joinClassNames(styles.marquee, className)}>
        <ul role="list" aria-label={label} className={joinClassNames(styles.group, styles.staticGroup)}>
          {items.map((item) => (
            <li key={getItemKey(item)}>{renderItem(item)}</li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className={joinClassNames(styles.marquee, className)}>
      <div className={joinClassNames(styles.viewport, isPaused && styles.paused)}>
        <ul role="list" aria-label={label} className={styles.group}>
          {items.map((item) => (
            <li key={getItemKey(item)}>{renderItem(item)}</li>
          ))}
        </ul>
        <ul role="list" aria-hidden="true" className={styles.group}>
          {items.map((item) => (
            <li key={getItemKey(item)}>{renderItem(item)}</li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        className={styles.pauseButton}
        onClick={() => setIsPaused((wasPaused) => !wasPaused)}
      >
        {isPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        {isPaused ? 'Putar gerakan' : 'Jeda gerakan'}
      </button>
    </div>
  );
}
