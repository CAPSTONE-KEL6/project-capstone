import { Marquee } from '../Marquee/Marquee.jsx';
import { PartnerLogo } from '../PartnerLogo/PartnerLogo.jsx';

/**
 * Baris logo mitra yang bergulir pelan dengan tombol jeda. Hanya untuk mitra nyata.
 * `partners`: { name, logo? }[]; mitra tanpa logo resmi tampil sebagai nama.
 */
export function PartnerLogoMarquee({ partners, label = 'Logo mitra' }) {
  return (
    <Marquee
      label={label}
      items={partners}
      getItemKey={(partner) => partner.name}
      renderItem={(partner) => <PartnerLogo name={partner.name} logo={partner.logo} />}
    />
  );
}
