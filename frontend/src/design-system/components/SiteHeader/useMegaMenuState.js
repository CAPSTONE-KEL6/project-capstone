import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { MEGA_MENU_CLOSE_DELAY_MS } from '../../tokens/motion.js';

/**
 * Status mega menu yang sedang terbuka. `closeMenuSoon` memberi jeda singkat saat kursor keluar
 * agar panel tidak berkedip ketika kursor berpindah dari tombol ke panel; pindah halaman menutupnya.
 */
export function useMegaMenuState() {
  const [openMenuId, setOpenMenuId] = useState(null);
  const closeTimerRef = useRef(null);
  const { pathname } = useLocation();

  const cancelClose = useCallback(() => window.clearTimeout(closeTimerRef.current), []);

  const openMenu = useCallback(
    (menuId) => {
      cancelClose();
      setOpenMenuId(menuId);
    },
    [cancelClose],
  );

  const closeMenu = useCallback(() => {
    cancelClose();
    setOpenMenuId(null);
  }, [cancelClose]);

  const closeMenuSoon = useCallback(() => {
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => setOpenMenuId(null), MEGA_MENU_CLOSE_DELAY_MS);
  }, [cancelClose]);

  useEffect(() => closeMenu(), [pathname, closeMenu]);
  useEffect(() => cancelClose, [cancelClose]);

  return { openMenuId, openMenu, closeMenu, closeMenuSoon };
}
