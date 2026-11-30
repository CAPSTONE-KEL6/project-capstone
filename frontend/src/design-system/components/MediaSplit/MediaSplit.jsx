import { Grid } from '../Grid/Grid.jsx';
import { ParallaxImage } from '../ParallaxImage/ParallaxImage.jsx';
import styles from './MediaSplit.module.css';

/**
 * Pola split teks + foto di grid 12 kolom: foto 7 kolom, teks 5 kolom, teks di tengah vertikal foto.
 * `mediaPosition="start"` meletakkan foto di kiri, `"end"` di kanan. Foto bergerak parallax halus.
 * `children`: isi teks (biasanya SectionHeading + paragraf + satu tautan).
 */
export function MediaSplit({ image, mediaPosition = 'start', children }) {
  const photo = <ParallaxImage className={styles.photo} image={image} />;
  const text = <div className={styles.text}>{children}</div>;
  const isMediaFirst = mediaPosition === 'start';

  return (
    <Grid layout={isMediaFirst ? 'split-7-5' : 'split-5-7'} align="center">
      {isMediaFirst ? photo : text}
      {isMediaFirst ? text : photo}
    </Grid>
  );
}
