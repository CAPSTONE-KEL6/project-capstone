import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { List, X } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { joinClassNames } from '../../joinClassNames.js';
import { gsap } from '../../animation/gsapRuntime.js';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock.js';
import { useScrollAnimation } from '../../animation/useScrollAnimation.js';
import {
  DURATION_SECONDS,
  EASING,
  GSAP_EASE,
  HEADER_CAPSULE_SCROLL_RANGE_PX,
  HEADER_CONDENSED_THRESHOLD_PX,
} from '../../tokens/motion.js';
import { Logo } from '../Logo/Logo.jsx';
import { DesktopNavigation } from './DesktopNavigation.jsx';
import { MobileNavigationSheet } from './MobileNavigationSheet.jsx';
import { useHasScrolledPast } from './useHasScrolledPast.js';
import { useMegaMenuState } from './useMegaMenuState.js';
import styles from './SiteHeader.module.css';

const MOBILE_MENU_ID = 'menu-navigasi-utama';

/**
 * Header situs publik. Di puncak halaman tampil selebar layar; saat di-scroll menyusut menjadi kapsul
 * kaca yang mengambang di tengah atas (progres terikat scroll lewat GSAP ScrollTrigger, variabel CSS
 * --capsule-progress). Tanpa gerak (reduced motion) kapsul langsung berganti lewat kelas.
 * - `isOverlay`: header transparan bertulisan terang di atas hero foto gelap
 * - `navigationItems`: { id, label, to, end?, megaMenu? } (lihat content/siteNavigation.js)
 * - `utilityActions`: aksi sekunder (Cek Status) yang tampil sebagai item menu terakhir
 * - `callToAction`: satu tombol pil navy kecil di kanan
 */
export function SiteHeader({ navigationItems, utilityActions, callToAction, isOverlay = false }) {
  const headerRef = useRef(null);
  const menuToggleRef = useRef(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { openMenuId, openMenu, closeMenu, closeMenuSoon } = useMegaMenuState();
  const isMegaMenuOpen = openMenuId !== null;
  const isAnyMenuOpen = isMegaMenuOpen || isMobileMenuOpen;
  const isCondensed = useHasScrolledPast(HEADER_CONDENSED_THRESHOLD_PX);
  const isInverse = isOverlay && !isCondensed && !isMobileMenuOpen && !isMegaMenuOpen;

  useScrollAnimation(headerRef, (header) => {
    gsap.fromTo(
      header,
      { '--capsule-progress': 0 },
      {
        '--capsule-progress': 1,
        ease: GSAP_EASE.scrub,
        scrollTrigger: { start: 0, end: HEADER_CAPSULE_SCROLL_RANGE_PX, scrub: true },
      },
    );
  });

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return undefined;
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    }
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isMobileMenuOpen]);

  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);

  /* Halaman di belakang menu tidak ikut ter-scroll; lapisan latar menutup menu saat diklik. */
  useBodyScrollLock(isAnyMenuOpen);

  function closeAllMenus() {
    closeMenu();
    closeMobileMenu();
  }

  return (
    <header
      ref={headerRef}
      className={joinClassNames(
        styles.siteHeader,
        isCondensed && styles.condensed,
        isInverse && styles.inverse,
        !isOverlay && styles.solidAtTop,
      )}
    >
      <AnimatePresence>
        {isAnyMenuOpen && (
          <motion.div
            className={styles.backdrop}
            aria-hidden="true"
            onClick={closeAllMenus}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION_SECONDS.base, ease: EASING.standard }}
          />
        )}
      </AnimatePresence>
      <div className={styles.shell}>
        <div className={styles.surface} aria-hidden="true" />
        <div className={styles.bar}>
          <Logo isCompact={isCondensed} />
          <DesktopNavigation
            items={navigationItems}
            utilityActions={utilityActions}
            openMenuId={openMenuId}
            onOpenMenu={openMenu}
            onCloseMenu={closeMenu}
            onCloseMenuSoon={closeMenuSoon}
          />
          <Link className={styles.callToAction} to={callToAction.to}>
            {callToAction.label}
          </Link>
          <button
            ref={menuToggleRef}
            type="button"
            className={styles.menuToggle}
            aria-expanded={isMobileMenuOpen}
            aria-controls={MOBILE_MENU_ID}
            onClick={() => setIsMobileMenuOpen((wasOpen) => !wasOpen)}
          >
            {isMobileMenuOpen ? <X aria-hidden="true" /> : <List aria-hidden="true" />}
            {isMobileMenuOpen ? 'Tutup' : 'Menu'}
          </button>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <MobileNavigationSheet
              id={MOBILE_MENU_ID}
              items={navigationItems}
              utilityActions={utilityActions}
              callToAction={callToAction}
              onClose={closeMobileMenu}
            />
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
