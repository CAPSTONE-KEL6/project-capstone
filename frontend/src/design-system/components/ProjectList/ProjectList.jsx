import { ScrollReveal } from '../ScrollReveal/ScrollReveal.jsx';
import styles from './ProjectList.module.css';

/**
 * Daftar pekerjaan nyata: jenis pekerjaan di kiri, nama klien di kanan, dipisah garis tipis.
 * `projects`: { client, work }[]. Hanya untuk pekerjaan yang bisa dibuktikan perusahaan.
 */
export function ProjectList({ projects }) {
  return (
    <ScrollReveal as="ul" role="list" staggerChildren>
      {projects.map((project) => (
        <li key={project.client} className={styles.project}>
          <h3 className={styles.work}>{project.work}</h3>
          <p className={styles.client}>{project.client}</p>
        </li>
      ))}
    </ScrollReveal>
  );
}
