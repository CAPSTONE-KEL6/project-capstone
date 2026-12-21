import styles from './ProductShowcase.module.css';

/**
 * Satu momen berwarna di hero beranda: foto produk nyata yang ditata sebagai objek. Kartu utama
 * (foto berlatar putih, menyatu dengan halaman), kartu kedua dipotong rapi dengan sudut kartu dan
 * bayangan netral, dan detail chip dalam bingkai kecil. Tanpa gerak terus-menerus.
 * `primary`, `secondary`, `detail`: { src, width, height, alt }.
 */
export function ProductShowcase({ primary, secondary, detail }) {
  return (
    <div className={styles.showcase}>
      <img
        className={styles.primary}
        src={primary.src}
        width={primary.width}
        height={primary.height}
        alt={primary.alt}
        fetchpriority="high"
      />
      <img
        className={styles.secondary}
        src={secondary.src}
        width={secondary.width}
        height={secondary.height}
        alt={secondary.alt}
      />
      <img
        className={styles.detail}
        src={detail.src}
        width={detail.width}
        height={detail.height}
        alt={detail.alt}
      />
    </div>
  );
}
