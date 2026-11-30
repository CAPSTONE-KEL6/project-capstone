import { ArrowRight, MagnifyingGlass } from '@phosphor-icons/react';
import {
  Breadcrumb,
  Button,
  Card,
  SectionHeading,
  Stack,
  Tag,
  TextLink,
} from '../../../design-system/index.js';
import { contact } from '../../../content/companyProfile.js';
import { pagePaths } from '../../../content/siteNavigation.js';
import styles from '../DesignSystemPage.module.css';

/* Tombol, tautan, breadcrumb, dan tag dengan semua state. Sorot dan tekan Tab untuk melihat hover dan fokus. */
export function ActionGuideSection() {
  return (
    <section id="tombol" className={styles.topic} aria-labelledby="judul-tombol">
      <Stack gap="heading">
        <SectionHeading
          id="judul-tombol"
          title="Tombol, tautan, tag"
          lead="Satu tombol utama per blok (Mantis, teks navy), paling banyak satu tombol sekunder. Teks tombol menyebut aksinya: Ajukan Kebutuhan, Cek Status Tiket, Diskusikan kebutuhan."
        />
        <Stack gap="tight">
          <p className={styles.tokenName}>Varian di latar terang</p>
          <div className={styles.row}>
            <Button>Ajukan Kebutuhan</Button>
            <Button variant="secondary">Semua layanan</Button>
            <Button size="lg">Besar (hero)</Button>
          </div>
        </Stack>
        <Stack gap="tight">
          <p className={styles.tokenName}>State: ikon, memuat, nonaktif</p>
          <div className={styles.row}>
            <Button variant="secondary" leadingIcon={<MagnifyingGlass />}>
              Cek Status Tiket
            </Button>
            <Button variant="secondary" trailingIcon={<ArrowRight />} to={pagePaths.products}>
              Semua produk
            </Button>
            <Button isLoading>Mengirim</Button>
            <Button disabled>Nonaktif</Button>
          </div>
        </Stack>
        <Card tone="navy">
          <Stack gap="tight">
            <p className={styles.tokenName}>Varian di latar navy</p>
            <div className={styles.row}>
              <Button variant="accent">Ajukan Kebutuhan</Button>
              <Button variant="secondary-inverse">Lihat Layanan</Button>
            </div>
          </Stack>
        </Card>
        <Stack gap="tight">
          <p className={styles.tokenName}>TextLink</p>
          <p>
            Tautan di dalam kalimat, mis. kirim email ke{' '}
            <TextLink href={`mailto:${contact.email}`}>{contact.email}</TextLink>.
          </p>
          <div className={styles.row}>
            <TextLink to={pagePaths.services} hasArrow>
              Lihat detail layanan
            </TextLink>
            <TextLink href={contact.mapUrl} isExternal hasArrow>
              Buka di Google Maps
            </TextLink>
          </div>
        </Stack>
        <Stack gap="tight">
          <p className={styles.tokenName}>Breadcrumb dan Tag</p>
          <Breadcrumb
            items={[
              { label: 'Beranda', to: pagePaths.home },
              { label: 'Design System', to: pagePaths.designSystem },
            ]}
          />
          <ul role="list" className={styles.row}>
            <li>
              <Tag>Transportasi</Tag>
            </li>
            <li>
              <Tag>Ritel</Tag>
            </li>
            <li>
              <Tag>Layanan publik</Tag>
            </li>
          </ul>
        </Stack>
      </Stack>
    </section>
  );
}
