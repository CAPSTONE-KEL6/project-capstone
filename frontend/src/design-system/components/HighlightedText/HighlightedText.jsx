import styles from './HighlightedText.module.css';

/**
 * Teks dengan satu potongan berwarna aksen (hijau di latar terang, lime di latar gelap).
 * Bila `highlight` tidak ditemukan di `text`, teks tampil apa adanya.
 */
export function HighlightedText({ text, highlight }) {
  const startIndex = highlight ? text.indexOf(highlight) : -1;
  if (startIndex === -1) {
    return text;
  }
  return (
    <>
      {text.slice(0, startIndex)}
      <span className={styles.highlight}>{highlight}</span>
      {text.slice(startIndex + highlight.length)}
    </>
  );
}
