import { joinClassNames } from '../../joinClassNames.js';
import { TiltSurface } from '../TiltSurface/TiltSurface.jsx';
import styles from './FloatingCardStack.module.css';

/**
 * Dua foto kartu produk nyata bertumpuk dalam ruang 3D, miring mengikuti kursor. Menunjukkan apa yang
 * dijual tanpa teks; dipakai sebagai visual hero. `backImage` dan `frontImage`: { src, width, height, alt }.
 */
export function FloatingCardStack({ backImage, frontImage }) {
  return (
    <div className={styles.stage}>
      <TiltSurface className={styles.tilt}>
        <img
          className={joinClassNames(styles.card, styles.back)}
          src={backImage.src}
          width={backImage.width}
          height={backImage.height}
          alt={backImage.alt}
        />
        <img
          className={joinClassNames(styles.card, styles.front)}
          src={frontImage.src}
          width={frontImage.width}
          height={frontImage.height}
          alt={frontImage.alt}
        />
      </TiltSurface>
    </div>
  );
}
