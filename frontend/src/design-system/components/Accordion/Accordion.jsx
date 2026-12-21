import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus } from '@phosphor-icons/react';
import { DURATION_SECONDS, EASING } from '../../tokens/motion.js';
import styles from './Accordion.module.css';

const PANEL_TRANSITION = { duration: DURATION_SECONDS.slow, ease: EASING.emphasized };

/**
 * Daftar tanya-jawab yang bisa dibuka satu per satu. Setiap pertanyaan adalah tombol di dalam
 * judul (h3) dengan aria-expanded, sehingga bisa dipakai dengan Tab, Enter, dan Spasi.
 * Panel membuka dengan tinggi yang mengalir halus; reduced motion membuatnya langsung tampil.
 * `items`: { id, question, answer }[]; `answer` berupa teks atau elemen.
 */
export function Accordion({ items, headingLevel = 'h3' }) {
  const [openItemId, setOpenItemId] = useState(null);
  const baseId = useId();
  const HeadingTag = headingLevel;

  return (
    <div className={styles.accordion}>
      {items.map((item) => {
        const isOpen = openItemId === item.id;
        const buttonId = `${baseId}-${item.id}-tombol`;
        const panelId = `${baseId}-${item.id}-isi`;
        return (
          <div key={item.id} className={styles.item}>
            <HeadingTag className={styles.heading}>
              <button
                id={buttonId}
                type="button"
                className={styles.trigger}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenItemId(isOpen ? null : item.id)}
              >
                <span>{item.question}</span>
                {isOpen ? (
                  <Minus className={styles.icon} aria-hidden="true" />
                ) : (
                  <Plus className={styles.icon} aria-hidden="true" />
                )}
              </button>
            </HeadingTag>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={styles.panel}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={PANEL_TRANSITION}
                >
                  <div className={styles.answer}>{item.answer}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
