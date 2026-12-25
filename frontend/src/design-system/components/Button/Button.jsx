import { ArrowRight } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { joinClassNames } from '../../joinClassNames.js';
import { Spinner } from '../Spinner/Spinner.jsx';
import styles from './Button.module.css';

const VARIANT_CLASS_NAMES = {
  primary: styles.primary,
  accent: styles.accent,
  secondary: styles.secondary,
  'secondary-inverse': styles.secondaryInverse,
};

const SIZE_CLASS_NAMES = {
  sm: styles.sizeCompact,
  md: styles.sizeMedium,
  lg: styles.sizeLarge,
};

/**
 * Tombol aksi. `to` dirender sebagai Link router (pindah halaman tanpa memuat ulang), `href` sebagai <a>
 * (tautan luar, mailto, tel), dan tanpa keduanya sebagai <button> (aksi).
 * `accent` hanya untuk permukaan gelap (lime di atas navy), sesuai DESIGN.md.
 * `hasArrow` menambah panah dalam lingkaran di kanan, untuk ajakan utama yang membuka halaman atau formulir.
 * `isLoading` menonaktifkan tombol dan menampilkan spinner; teks tombol tetap menjelaskan aksinya.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  href,
  to,
  leadingIcon,
  trailingIcon,
  hasArrow = false,
  isLoading = false,
  disabled,
  type = 'button',
  className,
  children,
  ...rest
}) {
  const classNames = joinClassNames(
    styles.button,
    VARIANT_CLASS_NAMES[variant],
    SIZE_CLASS_NAMES[size],
    className,
  );

  const content = (
    <>
      {isLoading && <Spinner />}
      {leadingIcon && !isLoading && (
        <span className={styles.icon} aria-hidden="true">
          {leadingIcon}
        </span>
      )}
      <span>{children}</span>
      {trailingIcon && (
        <span className={styles.icon} aria-hidden="true">
          {trailingIcon}
        </span>
      )}
      {hasArrow && (
        <span className={styles.arrow} aria-hidden="true">
          <ArrowRight weight="bold" />
        </span>
      )}
    </>
  );

  if (to) {
    return (
      <Link className={classNames} to={to} {...rest}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a className={classNames} href={href} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button
      className={classNames}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {content}
    </button>
  );
}
