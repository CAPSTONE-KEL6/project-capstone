import { useEffect, useRef } from 'react';
import { mountInteractiveGrid } from './mountInteractiveGrid.js';
import styles from './InteractiveGrid.module.css';

/**
 * Kisi garis tipis yang menyala dan melentur ke arah kursor. Hiasan: diletakkan sebagai anak langsung
 * dari panel gelap ber-`position: relative; isolation: isolate`. Diam di layar sentuh dan reduced motion.
 * `isFaded`: kisi memudar ke bawah (hero).
 */
export function InteractiveGrid({ isFaded = false }) {
  const canvasRef = useRef(null);

  useEffect(() => mountInteractiveGrid(canvasRef.current), []);

  return <canvas ref={canvasRef} className={isFaded ? styles.faded : styles.grid} aria-hidden="true" />;
}
