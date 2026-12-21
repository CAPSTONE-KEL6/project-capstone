import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CaretDown } from '@phosphor-icons/react';
import { NavLink, useLocation } from 'react-router';
import { joinClassNames } from '../../joinClassNames.js';
import { DURATION_SECONDS, EASING, MEGA_MENU_OFFSET_PX } from '../../tokens/motion.js';
import { MegaMenuPanel } from './MegaMenuPanel.jsx';
import headerStyles from './SiteHeader.module.css';
import styles from './MegaMenu.module.css';

/**
 * Menu utama desktop. Item dengan `megaMenu` membuka panel saat kursor masuk, saat tombolnya diklik,
 * atau lewat keyboard (Enter/Spasi). Panel menutup dengan jeda singkat saat kursor keluar agar tidak
 * berkedip, saat Escape (fokus kembali ke tombol), atau saat fokus keluar dari item.
 * Status terbuka dipegang SiteHeader (useMegaMenuState) agar lapisan latar dan kunci scroll ikut.
 * `utilityActions` (mis. Cek Status) tampil sebagai item terakhir dengan gaya tautan yang sama.
 */
export function DesktopNavigation({ items, utilityActions, openMenuId, onOpenMenu, onCloseMenu, onCloseMenuSoon }) {
  const triggerRefs = useRef({});
  const { pathname } = useLocation();

  useEffect(() => {
    if (!openMenuId) {
      return undefined;
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        triggerRefs.current[openMenuId]?.focus();
        onCloseMenu();
      }
    }
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [openMenuId, onCloseMenu]);

  function closeWhenFocusLeaves(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      onCloseMenu();
    }
  }

  return (
    <nav className={headerStyles.desktopNavigation} aria-label="Navigasi utama">
      <ul role="list" className={headerStyles.navigationList}>
        {items.map((item) => {
          if (!item.megaMenu) {
            return (
              <li key={item.id} onPointerEnter={onCloseMenu}>
                <NavLink className={headerStyles.navigationLink} to={item.to} end={item.end}>
                  {item.label}
                </NavLink>
              </li>
            );
          }

          const isOpen = openMenuId === item.id;
          const panelId = `mega-menu-${item.id}`;
          const isCurrentSection = pathname.startsWith(item.to);
          return (
            <li
              key={item.id}
              onPointerEnter={(event) => event.pointerType === 'mouse' && onOpenMenu(item.id)}
              onPointerLeave={(event) => event.pointerType === 'mouse' && onCloseMenuSoon()}
              onBlur={closeWhenFocusLeaves}
            >
              <button
                ref={(element) => {
                  triggerRefs.current[item.id] = element;
                }}
                type="button"
                className={joinClassNames(headerStyles.navigationLink, isCurrentSection && headerStyles.currentSection)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => (isOpen ? onCloseMenu() : onOpenMenu(item.id))}
              >
                {item.label}
                <CaretDown className={joinClassNames(styles.caret, isOpen && styles.caretOpen)} aria-hidden="true" />
              </button>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    className={styles.panel}
                    initial={{ opacity: 0, y: -MEGA_MENU_OFFSET_PX }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -MEGA_MENU_OFFSET_PX }}
                    transition={{ duration: DURATION_SECONDS.base, ease: EASING.emphasized }}
                  >
                    <MegaMenuPanel title={item.label} menu={item.megaMenu} overviewTo={item.to} onNavigate={onCloseMenu} />
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
        {utilityActions.map((action) => (
          <li key={action.id} onPointerEnter={onCloseMenu}>
            <button type="button" className={headerStyles.navigationLink} onClick={action.onClick}>
              {action.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
