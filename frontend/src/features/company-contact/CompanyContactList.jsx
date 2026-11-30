import { Clock, EnvelopeSimple, MapPin, Phone } from '@phosphor-icons/react';
import { ContactItem } from '../../design-system/index.js';
import { contact } from '../../content/companyProfile.js';
import styles from './CompanyContactList.module.css';

/** Alamat, email, telepon, dan jam kantor IBB. Dipakai di beranda (dekat formulir) dan halaman Tentang Kami. */
export function CompanyContactList() {
  return (
    <address className={styles.contactList}>
      <ContactItem icon={MapPin} label="Alamat kantor">
        <span>
          {contact.addressLines.map((line) => (
            <span key={line} className={styles.addressLine}>
              {line}
            </span>
          ))}
        </span>
        <a href={contact.mapUrl} target="_blank" rel="noreferrer">
          Buka di Google Maps
          <span className="visually-hidden"> (membuka tab baru)</span>
        </a>
      </ContactItem>
      <ContactItem icon={EnvelopeSimple} label="Email">
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
      </ContactItem>
      <ContactItem icon={Phone} label="Telepon / WhatsApp">
        <a href={`tel:${contact.phoneHref}`}>{contact.phoneLabel}</a>
      </ContactItem>
      <ContactItem icon={Clock} label="Jam operasional">
        {contact.officeHours}
      </ContactItem>
    </address>
  );
}
