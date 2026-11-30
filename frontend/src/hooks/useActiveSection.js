import { useEffect, useState } from 'react';

/* Pita tengah layar: section dianggap aktif saat melewati 40% sampai 55% tinggi layar. */
const ACTIVE_BAND_MARGIN = '-40% 0px -45% 0px';

/** Mengembalikan id section yang sedang dibaca, untuk penanda di daftar isi yang menempel. */
export function useActiveSection(sectionIds) {
  const [activeId, setActiveId] = useState(sectionIds[0]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries.find((entry) => entry.isIntersecting);
        if (visibleEntry) {
          setActiveId(visibleEntry.target.id);
        }
      },
      { rootMargin: ACTIVE_BAND_MARGIN },
    );
    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) {
        observer.observe(section);
      }
    });
    return () => observer.disconnect();
  }, [sectionIds]);

  return activeId;
}
