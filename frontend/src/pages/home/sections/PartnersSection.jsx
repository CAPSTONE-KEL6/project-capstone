import { Container, Grid, PartnerLogo, Section, SectionHeading, Stack } from '../../../design-system/index.js';
import { partners } from '../../../content/companyProfile.js';
import styles from './PartnersSection.module.css';

/*
 * Mitra nyata sebagai baris logo statis: hanya empat logo, jadi tidak perlu bergulir. Mitra tanpa
 * logo resmi tampil sebagai nama di kotak yang sama.
 */
export function PartnersSection() {
  return (
    <Section id="mitra" hasDivider labelledBy="judul-mitra">
      <Container>
        <Stack gap="heading">
          <SectionHeading id="judul-mitra" title="Mitra pengadaan kartu dan chip" />
          <Grid as="ul" role="list" layout="cards-4" isStaggered aria-label="Logo mitra">
            {partners.map((partner) => (
              <li key={partner.name}>
                <PartnerLogo className={styles.logo} name={partner.name} logo={partner.logo} />
              </li>
            ))}
          </Grid>
        </Stack>
      </Container>
    </Section>
  );
}
