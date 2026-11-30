import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { List, X } from '@phosphor-icons/react';
import { Link, NavLink } from 'react-router';
import { joinClassNames } from '../../joinClassNames.js';
import { DURATION_SECONDS, EASING, HEADER_SCROLL_THRESHOLD_PX } from '../../tokens/motion.js';
import { Button } from '../Button/Button.jsx';
import { Container } from '../Container/Container.jsx';
import { Logo } from '../Logo/Logo.jsx';
import styles from './SiteHeader.module.css';

const MOBILE_MENU_ID = 'menu-navigasi-utama';

function useHasScrolledPast(thresholdPx) {
  const [hasScrolledPast, setHasScrolledPast] = useState(false);

  useEffect(() => {
    function updateScrollState() {
      setHasScrolledPast(window.scrollY > thresholdPx);
    }
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, [thresholdPx]);

  return hasScrolledPast;
}

/**
 * Header situs publik.
 * - `isOverlay`: transparan di atas hero, lalu solid dan lebih ringkas setelah halaman di-scroll.
 * - `navigationItems` ({ label, to, end }): halaman aktif ditandai garis bawah dan aria-current dari route.
 * - `utilityActions`: jalur sekunder (Cek Status Tiket, Login Staf), terpisah dari CTA utama.
 */
export function SiteHeader({ navigationItems, utilityActions, callToAction, isOverlay = false }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuToggleRef = useRef(null);
  const hasScrolled = useHasScrolledPast(HEADER_SCROLL_THRESHOLD_PX);
  const isTransparent = isOverlay && !hasScrolled && !isMenuOpen;

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    }

    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isMenuOpen]);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  function runUtilityAction(action) {
    closeMenu();
    action.onClick?.();
  }

  return (
    <header
      className={joinClassNames(
        styles.siteHeader,
        isTransparent ? styles.transparent : styles.solid,
        hasScrolled && styles.compact,
      )}
    >
      <Container className={styles.bar}>
        <Logo />

        <nav className={styles.desktopNavigation} aria-label="Navigasi utama">
          <ul role="list" className={styles.navigationList}>
            {navigationItems.map((item) => (
              <li key={item.to}>
                <NavLink className={styles.navigationLink} to={item.to} end={item.end}>
                  {({ isActive }) => (
                    <>
                      {item.label}
                      {isActive && (
                        <motion.span
                          layoutId="penanda-menu-aktif"
                          className={styles.activeIndicator}
                          transition={{ duration: DURATION_SECONDS.base, ease: EASING.emphasized }}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.desktopActions}>
          {utilityActions.map((action) => (
            <UtilityAction key={action.id} action={action} onActivate={() => runUtilityAction(action)} />
          ))}
          <Button variant={isTransparent ? 'accent' : 'primary'} to={callToAction.to}>
            {callToAction.label}
          </Button>
        </div>

        <button
          ref={menuToggleRef}
          type="button"
          className={styles.menuToggle}
          aria-expanded={isMenuOpen}
          aria-controls={MOBILE_MENU_ID}
          onClick={() => setIsMenuOpen((wasOpen) => !wasOpen)}
        >
          {isMenuOpen ? <X aria-hidden="true" /> : <List aria-hidden="true" />}
          {isMenuOpen ? 'Tutup' : 'Menu'}
        </button>
      </Container>

      <AnimatePresence initial={false}>
        {isMenuOpen && (
          <motion.nav
            id={MOBILE_MENU_ID}
            className={styles.mobileMenu}
            aria-label="Navigasi utama"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: DURATION_SECONDS.base, ease: EASING.emphasized }}
          >
            <Container className={styles.mobileMenuContent}>
              <ul role="list" className={styles.mobileNavigationList}>
                {navigationItems.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      className={styles.mobileNavigationLink}
                      to={item.to}
                      end={item.end}
                      onClick={closeMenu}
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className={styles.mobileUtilityList}>
                {utilityActions.map((action) => (
                  <UtilityAction
                    key={action.id}
                    action={action}
                    onActivate={() => runUtilityAction(action)}
                  />
                ))}
              </div>
              <Button className={styles.mobileCallToAction} to={callToAction.to} onClick={closeMenu}>
                {callToAction.label}
              </Button>
            </Container>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function UtilityAction({ action, onActivate }) {
  const ActionIcon = action.icon;
  const content = (
    <>
      <ActionIcon className={styles.utilityIcon} aria-hidden="true" />
      {action.label}
    </>
  );

  if (action.to) {
    return (
      <Link className={styles.utilityAction} to={action.to} onClick={onActivate}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={styles.utilityAction} onClick={onActivate}>
      {content}
    </button>
  );
}
