import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CaretDown } from '@phosphor-icons/react';
import { Link, NavLink } from 'react-router';
import { joinClassNames } from '../../joinClassNames.js';
import { DURATION_SECONDS, EASING, MEGA_MENU_OFFSET_PX } from '../../tokens/motion.js';
import { Button } from '../Button/Button.jsx';
import styles from './MobileNavigationSheet.module.css';

const SHEET_TRANSITION = { duration: DURATION_SECONDS.base, ease: EASING.emphasized };

/**
 * Lembar menu ponsel dan tablet. Produk dan Layanan menjadi akordeon berisi daftar item yang sama
 * dengan mega menu desktop. `onClose` dipanggil setiap kali tautan atau aksi dipilih.
 */
export function MobileNavigationSheet({ id, items, utilityActions, callToAction, onClose }) {
  const [expandedItemId, setExpandedItemId] = useState(null);

  function runUtilityAction(action) {
    onClose();
    action.onClick?.();
  }

  return (
    <motion.nav
      id={id}
      className={styles.sheet}
      aria-label="Navigasi utama"
      initial={{ opacity: 0, y: -MEGA_MENU_OFFSET_PX }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -MEGA_MENU_OFFSET_PX }}
      transition={SHEET_TRANSITION}
    >
      <ul role="list" className={styles.list}>
        {items.map((item) => {
          if (!item.megaMenu) {
            return (
              <li key={item.id}>
                <NavLink className={styles.link} to={item.to} end={item.end} onClick={onClose}>
                  {item.label}
                </NavLink>
              </li>
            );
          }

          const isExpanded = expandedItemId === item.id;
          const groupId = `menu-ponsel-${item.id}`;
          return (
            <li key={item.id}>
              <button
                type="button"
                className={styles.link}
                aria-expanded={isExpanded}
                aria-controls={groupId}
                onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
              >
                {item.label}
                <CaretDown className={joinClassNames(styles.caret, isExpanded && styles.caretOpen)} aria-hidden="true" />
              </button>
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.ul
                    id={groupId}
                    role="list"
                    className={styles.subList}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={SHEET_TRANSITION}
                  >
                    {item.megaMenu.items.map((subItem) => (
                      <li key={subItem.to}>
                        <Link className={styles.subLink} to={subItem.to} onClick={onClose}>
                          {subItem.label}
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link className={joinClassNames(styles.subLink, styles.overview)} to={item.to} onClick={onClose}>
                        {item.megaMenu.overviewLabel}
                      </Link>
                    </li>
                  </motion.ul>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
      <div className={styles.utilities}>
        {utilityActions.map((action) => (
          <button key={action.id} type="button" className={styles.link} onClick={() => runUtilityAction(action)}>
            {action.label}
          </button>
        ))}
      </div>
      <Button className={styles.callToAction} to={callToAction.to} onClick={onClose}>
        {callToAction.label}
      </Button>
    </motion.nav>
  );
}
