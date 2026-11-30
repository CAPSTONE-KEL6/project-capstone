import { ArrowRight } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { joinClassNames } from '../../joinClassNames.js';
import styles from './TextLink.module.css';

/**
 * Tautan teks. `to` untuk halaman di situs ini (router), `href` untuk mailto, tel, atau situs luar
 * (`isExternal` membuka tab baru dan memberi tahu pembaca layar).
 * `hasArrow`: tautan mandiri di akhir blok (mis. "Lihat detail layanan"); panah bergeser saat disorot.
 * Selalu bergaris bawah sehingga tidak dibedakan dengan warna saja.
 */
export function TextLink({ to, href, isExternal = false, hasArrow = false, className, children }) {
  const classNames = joinClassNames(styles.textLink, hasArrow && styles.standalone, className);
  const content = (
    <>
      {children}
      {isExternal && <span className="visually-hidden"> (membuka tab baru)</span>}
      {hasArrow && <ArrowRight className={styles.arrow} aria-hidden="true" />}
    </>
  );

  if (to) {
    return (
      <Link className={classNames} to={to}>
        {content}
      </Link>
    );
  }

  return (
    <a
      className={classNames}
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noreferrer' : undefined}
    >
      {content}
    </a>
  );
}
