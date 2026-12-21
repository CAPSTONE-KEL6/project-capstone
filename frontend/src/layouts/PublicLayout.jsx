import { CallToActionBand, joinClassNames, SiteFooter, SiteHeader, SkipLink } from '../design-system/index.js';
import { closingCallToAction, company, contact } from '../content/companyProfile.js';
import {
  footerLinkGroups,
  inquiryCallToAction,
  navigationItems,
} from '../content/siteNavigation.js';
import { useTicketStatusDialog } from '../features/ticket-status/useTicketStatusDialog.js';
import { useScrollOnNavigate } from '../hooks/useScrollOnNavigate.js';
import styles from './PublicLayout.module.css';

const MAIN_CONTENT_ID = 'konten-utama';

/**
 * Kerangka halaman publik: header, isi, pita ajakan, footer.
 * - `hasHeroUnderHeader`: halaman dibuka hero foto, header transparan menimpanya; tanpa hero, konten
 *   diberi jarak setinggi header.
 * - `isHeroDark`: hero di bawah header berupa foto gelap (teks header terang); beranda memakai hero putih.
 * - `hasClosingCallToAction`: pita "Siap Memulai Proyek" di atas footer. Beranda mematikannya karena
 *   formulir kebutuhan sudah ada tepat di atas footer.
 */
export function PublicLayout({
  hasHeroUnderHeader = false,
  isHeroDark = true,
  hasClosingCallToAction = true,
  children,
}) {
  const { openTicketStatus } = useTicketStatusDialog();
  useScrollOnNavigate();

  /* Login Staf tidak di navbar (permintaan pemilik); tautannya ada di kolom Perusahaan footer. */
  const utilityActions = [{ id: 'cek-status', label: 'Cek Status', onClick: () => openTicketStatus() }];

  return (
    <>
      <SkipLink targetId={MAIN_CONTENT_ID} />
      <SiteHeader
        navigationItems={navigationItems}
        utilityActions={utilityActions}
        callToAction={inquiryCallToAction}
        isOverlay={hasHeroUnderHeader && isHeroDark}
      />
      <main id={MAIN_CONTENT_ID} className={joinClassNames(!hasHeroUnderHeader && styles.offsetForHeader)}>
        {children}
      </main>
      {hasClosingCallToAction && (
        <CallToActionBand
          id="judul-ajakan-penutup"
          title={closingCallToAction.title}
          lead={closingCallToAction.lead}
          action={inquiryCallToAction}
        />
      )}
      <SiteFooter
        description={company.footerDescription}
        linkGroups={footerLinkGroups}
        contact={contact}
      />
    </>
  );
}
