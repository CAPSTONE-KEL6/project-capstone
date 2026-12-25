import { ArrowRight } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { joinClassNames } from '../../joinClassNames.js';
import styles from './MegaMenu.module.css';

/**
 * Isi mega menu bergaya ringkas: kolom berjudul kecil berisi item (ikon garis tipis + label), lalu
 * kolom "Unggulan" bergambar bila menu punya `featured`. `onNavigate` menutup panel setelah tautan dipilih.
 */
export function MegaMenuPanel({ title, menu, overviewTo, onNavigate }) {
  const { items, featured, overviewLabel } = menu;

  return (
    <div className={joinClassNames(styles.panelContent, !featured && styles.singleColumn)}>
      <div className={styles.listColumn}>
        <p className={styles.columnTitle}>{title}</p>
        <ul role="list" className={styles.itemList}>
          {items.map((item) => {
            const ItemIcon = item.icon;
            return (
              <li key={item.to}>
                <Link className={styles.itemLink} to={item.to} onClick={onNavigate}>
                  <ItemIcon className={styles.itemIcon} weight="light" aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <Link className={styles.overviewLink} to={overviewTo} onClick={onNavigate}>
          {overviewLabel}
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>

      {featured && (
        <div className={styles.featuredColumn}>
          <p className={styles.columnTitle}>Unggulan</p>
          <Link className={styles.featured} to={featured.to} onClick={onNavigate}>
            <img
              className={styles.featuredImage}
              src={featured.image.src}
              width={featured.image.width}
              height={featured.image.height}
              alt=""
              loading="lazy"
              decoding="async"
            />
            <span className={styles.featuredTitle}>{featured.title}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
