import { useEffect } from 'react';

/* Beberapa lapisan bisa terbuka bersamaan (mega menu lalu dialog); kunci baru dilepas saat semuanya tutup. */
let activeLockCount = 0;

function lockPage() {
  const root = document.documentElement;
  const scrollbarWidth = window.innerWidth - root.clientWidth;
  root.style.setProperty('--scrollbar-compensation', `${scrollbarWidth}px`);
  root.style.overflow = 'hidden';
}

function unlockPage() {
  const root = document.documentElement;
  root.style.removeProperty('--scrollbar-compensation');
  root.style.overflow = '';
}

/**
 * Mengunci scroll halaman selama `isLocked` true (mega menu, menu ponsel, dialog). Lebar scrollbar
 * yang hilang diganti padding (--scrollbar-compensation) agar tata letak tidak melompat.
 */
export function useBodyScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked) {
      return undefined;
    }
    if (activeLockCount === 0) {
      lockPage();
    }
    activeLockCount += 1;
    return () => {
      activeLockCount -= 1;
      if (activeLockCount === 0) {
        unlockPage();
      }
    };
  }, [isLocked]);
}
