import { motion } from 'motion/react';
import { DURATION_SECONDS, EASING, PAGE_TRANSITION_OFFSET_PX } from '../../tokens/motion.js';

/**
 * Pembungkus satu halaman di dalam <AnimatePresence mode="wait">: halaman lama memudar keluar,
 * halaman baru naik pelan masuk. Menandai perpindahan halaman tanpa membuat pengunjung menunggu.
 */
export function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: PAGE_TRANSITION_OFFSET_PX }}
      animate={{ opacity: 1, y: 0, transition: { duration: DURATION_SECONDS.slow, ease: EASING.emphasized } }}
      exit={{ opacity: 0, transition: { duration: DURATION_SECONDS.base, ease: EASING.standard } }}
    >
      {children}
    </motion.div>
  );
}
