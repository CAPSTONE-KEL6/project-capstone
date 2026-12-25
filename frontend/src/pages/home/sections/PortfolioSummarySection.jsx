import { Button, Container, ProjectList, Section, SectionHeading } from '../../../design-system/index.js';
import { portfolio } from '../../../content/companyProfile.js';
import { portfolioSummary } from '../../../content/homePage.js';
import { pagePaths, PORTFOLIO_SECTION_ID } from '../../../content/siteNavigation.js';
import styles from './PortfolioSummarySection.module.css';

const softwareProjects = portfolio.projects.filter((project) => project.isSoftware);

/* Bukti kerja di beranda: hanya proyek software; daftar lengkap ada di Tentang Kami. */
export function PortfolioSummarySection() {
  return (
    <Section id="portofolio" tone="blue" labelledBy="judul-portofolio">
      <Container className={styles.layout}>
        <div className={styles.intro}>
          <SectionHeading id="judul-portofolio" title={portfolioSummary.title} lead={portfolioSummary.lead} />
          <Button variant="secondary-inverse" to={`${pagePaths.about}#${PORTFOLIO_SECTION_ID}`}>
            {portfolioSummary.linkLabel}
          </Button>
        </div>
        <ProjectList projects={softwareProjects} />
      </Container>
    </Section>
  );
}
