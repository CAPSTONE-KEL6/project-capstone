import { Link } from 'react-router';
import { Container } from '../Container/Container.jsx';
import { Logo } from '../Logo/Logo.jsx';
import { FooterAction } from './FooterAction.jsx';
import styles from './SiteFooter.module.css';

/**
 * Footer korporat: identitas, kelompok tautan ke halaman nyata, kontak lengkap, jalur utilitas
 * (Cek Status Tiket, Login Staf), dan hak cipta.
 * - `linkGroups`: { id, title, links: { label, to }[] }[]
 * - `contact`: { companyName, email, phoneHref, phoneLabel, addressLines, officeHours }
 * - `utilityActions`: { id, label, icon, to? , onClick? }[] (bentuk sama dengan SiteHeader)
 */
export function SiteFooter({ description, linkGroups, contact, utilityActions }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.siteFooter}>
      <Container>
        <div className={styles.grid}>
          <div className={styles.identity}>
            <Logo />
            <p className={styles.description}>{description}</p>
            <div className={styles.actions}>
              {utilityActions.map((action) => (
                <FooterAction key={action.id} action={action} />
              ))}
            </div>
          </div>

          {linkGroups.map((group) => (
            <nav key={group.id} className={styles.linkGroup} aria-labelledby={`footer-${group.id}`}>
              <h2 id={`footer-${group.id}`} className={styles.groupTitle}>
                {group.title}
              </h2>
              <ul role="list" className={styles.linkList}>
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link className={styles.link} to={link.to}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className={styles.contactGroup}>
            <h2 className={styles.groupTitle}>Kontak</h2>
            <address className={styles.contact}>
              <p>
                {contact.addressLines.map((line) => (
                  <span key={line} className={styles.addressLine}>
                    {line}
                  </span>
                ))}
              </p>
              <a className={styles.link} href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
              <a className={styles.link} href={`tel:${contact.phoneHref}`}>
                {contact.phoneLabel}
              </a>
              <p className={styles.hours}>{contact.officeHours}</p>
            </address>
          </div>
        </div>

        <p className={styles.copyright}>
          © {currentYear} {contact.companyName}. Seluruh hak cipta dilindungi.
        </p>
      </Container>
    </footer>
  );
}
