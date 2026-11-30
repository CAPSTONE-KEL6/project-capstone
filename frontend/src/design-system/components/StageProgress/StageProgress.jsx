import { motion } from 'motion/react';
import { Check } from '@phosphor-icons/react';
import { joinClassNames } from '../../joinClassNames.js';
import { DURATION_SECONDS, EASING } from '../../tokens/motion.js';
import styles from './StageProgress.module.css';

/** Progres tahapan berurutan. Tahap aktif ditandai bentuk, warna, dan aria-current, bukan warna saja. */
export function StageProgress({ stages, currentIndex, label }) {
  const progressRatio = stages.length > 1 ? currentIndex / (stages.length - 1) : 1;

  return (
    <div className={styles.stageProgress}>
      <div className={styles.track} aria-hidden="true">
        <motion.div
          className={styles.fill}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progressRatio }}
          transition={{ duration: DURATION_SECONDS.slow, ease: EASING.emphasized }}
        />
      </div>
      <ol className={styles.stageList} aria-label={label}>
        {stages.map((stage, index) => {
          const isDone = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <li
              key={stage}
              className={joinClassNames(
                styles.stage,
                isDone && styles.stageDone,
                isCurrent && styles.stageCurrent,
              )}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <span className={styles.marker} aria-hidden="true">
                {isDone ? <Check weight="bold" /> : index + 1}
              </span>
              <span className={styles.stageName}>{stage}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
