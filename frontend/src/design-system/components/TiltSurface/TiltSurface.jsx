import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { joinClassNames } from '../../joinClassNames.js';
import { TILT_MAX_DEGREES, TILT_PERSPECTIVE_PX, TILT_SPRING } from '../../tokens/motion.js';
import styles from './TiltSurface.module.css';

const POINTER_RANGE = [-0.5, 0.5];

/**
 * Permukaan yang miring dalam 3D mengikuti kursor. Anak dengan kelas `depth` bisa diberi translateZ
 * sendiri agar terasa berlapis. Hanya aktif untuk mouse dan tidak aktif bila reduced motion.
 */
export function TiltSurface({ maxDegrees = TILT_MAX_DEGREES, className, children }) {
  const prefersReducedMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(useTransform(pointerY, POINTER_RANGE, [maxDegrees, -maxDegrees]), TILT_SPRING);
  const rotateY = useSpring(useTransform(pointerX, POINTER_RANGE, [-maxDegrees, maxDegrees]), TILT_SPRING);

  function followPointer(event) {
    if (prefersReducedMotion || event.pointerType !== 'mouse') {
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5);
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5);
  }

  function resetTilt() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <motion.div
      className={joinClassNames(styles.tiltSurface, className)}
      style={{ rotateX, rotateY, transformPerspective: TILT_PERSPECTIVE_PX }}
      onPointerMove={followPointer}
      onPointerLeave={resetTilt}
    >
      {children}
    </motion.div>
  );
}
