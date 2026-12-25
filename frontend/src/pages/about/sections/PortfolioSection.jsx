import { Container, ProjectList, Section, SectionHeading } from '../../../design-system/index.js';
import { portfolio } from '../../../content/companyProfile.js';
import { PORTFOLIO_SECTION_ID } from '../../../content/siteNavigation.js';
import styles from './PortfolioSection.module.css';

/* Pekerjaan nyata dari situs resmi perusahaan: judul di kiri, daftar pekerjaan dan kliennya di kanan. */
export function PortfolioSection() {
  return (
    <Section id={PORTFOLIO_SECTION_ID} tone="mint" labelledBy="judul-portofolio">
      <Container className={styles.layout}>
        <SectionHeading id="judul-portofolio" title={portfolio.title} lead={portfolio.lead} />
        <ProjectList projects={portfolio.projects} />
      </Container>
    </Section>
  );
}
