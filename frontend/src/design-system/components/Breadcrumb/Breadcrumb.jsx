import { CaretRight } from '@phosphor-icons/react';
import { Link } from 'react-router';
import styles from './Breadcrumb.module.css';

/** Jejak lokasi halaman. Item terakhir adalah halaman ini (tanpa tautan, aria-current="page"). */
export function Breadcrumb({ items }) {
  const lastIndex = items.length - 1;

  return (
    <nav aria-label="Breadcrumb">
      <ol role="list" className={styles.list}>
        {items.map((item, index) => (
          <li key={item.label} className={styles.item}>
            {index === lastIndex ? (
              <span aria-current="page" className={styles.current}>
                {item.label}
              </span>
            ) : (
              <>
                <Link className={styles.link} to={item.to}>
                  {item.label}
                </Link>
                <CaretRight className={styles.separator} aria-hidden="true" />
              </>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
